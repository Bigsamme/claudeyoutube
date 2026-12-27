import React from "react";
import { Easing, random } from "remotion";
import { useCurrentFrame } from "remotion";
import { hit, mix, ramp, springAt } from "../../../../templates/remotion/math";
import { Person } from "../../../../templates/remotion/Person";
import { cue, cueEnd } from "../film";
import { Chip, Fill, Stage, curve, poly, serifX } from "./B-kit";
import { ADRIATIC, CROATIA, ISLES } from "./B-world";

const c = (p: string, n = 0) => cue("moho", p, n), e = (p: string, n = 0) => cueEnd("moho", p, n);
const T = {
  stamp: c("nineteen"), quake: c("earthquake"), name: c("andrija"), odd: c("something odd"), run: c("some of"), early: c("early"), deeper: c("taken"), down: c("down there"),
  faster: c("something faster"), end4: e("travel through"), disc: c("he'd discovered"), bottom: c("bottom"), today: c("today"), moho: c("moho"),
};
const RED = "#B3261E", INK = "#3A2A1C", NAVY = "#2B4A70";
const Rred = { jacket: "#C8322A", pants: "#4A1512", hat: "", skin: "#E2A37C", hair: "#3A2418" }, Rnavy = { jacket: NAVY, pants: "#1B2C44", hat: "", skin: "#E2A37C", hair: "#6B4A2E" };

const mx = (lon: number) => 860 + (lon - 16) * 158, my = (lat: number) => 470 - (lat - 44.7) * 222;
const m = (p: number[][]) => p.map(([a, b]) => [mx(a), my(b)]);
const EP = [mx(16.0), my(45.49)];

const PaperBg = () => (
  <>
    <Fill bg="radial-gradient(ellipse at 45% 40%, #F4E6C6 0%, #EBD9B4 45%, #D3B884 85%, #B99A63 100%)" />
    <Stage>
      {Array.from({ length: 26 }, (_, i) => <path key={i} d={`M${random(`pa${i}`) * 1920} ${random(`pb${i}`) * 1080}q${random(`pc${i}`) * 60 - 30} ${random(`pd${i}`) * 40} ${random(`pe${i}`) * 90 - 45} ${random(`pf${i}`) * 50}`} stroke="#8A6636" strokeOpacity={0.22} strokeWidth={1.6} fill="none" />)}
    </Stage>
  </>
);

/** Seismograph strip; the pen has drawn up to px `pen`. bumps: [x, height, colour]. */
const Strip: React.FC<{ y: number; pen: number; bumps: [number, number, string][]; f: number; h?: number }> = ({ y, pen, bumps, f, h = 210 }) => {
  const pts: number[][] = [];
  for (let x = 150; x <= Math.min(pen, 1770); x += 5) {
    let v = 3 * Math.sin(x * 0.31) * Math.sin(x * 0.043);
    for (const [bx, a] of bumps) if (x > bx) v += a * Math.exp(-(x - bx) / 70) * Math.sin((x - bx) * 0.24) * Math.min(1, (x - bx) / 14);
    pts.push([x, y + v]);
  }
  const last = pts[pts.length - 1] ?? [150, y];
  return (
    <g>
      <rect x={116} y={y - h / 2 + 12} width={1692} height={h} rx={8} fill="#000" opacity={0.18} />
      <rect x={112} y={y - h / 2} width={1696} height={h} rx={8} fill="#FBF3DD" stroke="#A98955" strokeWidth={3} />
      {Array.from({ length: 28 }, (_, i) => <line key={i} x1={150 + i * 60} x2={150 + i * 60} y1={y - h / 2 + 4} y2={y + h / 2 - 4} stroke="#C9A768" strokeWidth={i % 5 ? 1.2 : 2.6} opacity={0.6} />)}
      <line x1={114} x2={1806} y1={y} y2={y} stroke="#C9A768" strokeWidth={1.5} />
      {pts.length > 1 ? <path d={poly(pts, false)} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" /> : null}
      {pen < 1770 ? <g transform={`translate(${last[0]} ${last[1]})`}><path d="M0 0L34 -120L46 -116Z" fill="#6B5433" /><circle r={7} fill={RED} /></g> : null}
      <g opacity={0}>{f}</g>
    </g>
  );
};

const Portrait: React.FC<{ f: number }> = ({ f }) => {
  const s = springAt(f, T.name - 9, 16, 120), out = ramp(f, T.run - 12, T.run + 4);
  if (s <= 0) return null;
  return (
    <g transform={`translate(${1440 + (1 - s) * 620 + out * 700} 390) rotate(${3 + (1 - s) * 14})`}>
      <rect x={-232} y={-318} width={480} height={660} rx={10} fill="#000" opacity={0.25} />
      <rect x={-240} y={-330} width={480} height={660} rx={10} fill="#F6EACB" stroke="#A98955" strokeWidth={3} />
      <defs><clipPath id="mhO"><ellipse cx={0} cy={-30} rx={196} ry={256} /></clipPath><radialGradient id="mhP" cx="0.35" cy="0.3" r="0.9"><stop offset="0" stopColor="#D9BE8C" /><stop offset="1" stopColor="#8B6A3E" /></radialGradient>
        <linearGradient id="mhF" x1="0" x2="1"><stop offset="0" stopColor="#E9C9A0" /><stop offset="0.6" stopColor="#CDA077" /><stop offset="1" stopColor="#93694A" /></linearGradient></defs>
      <g clipPath="url(#mhO)">
        <rect x={-240} y={-330} width={480} height={660} fill="url(#mhP)" />
        {/* coat, collar, tie */}
        <path d="M-215 260C-205 120 -120 92 -58 72L62 72C130 95 205 120 220 260Z" fill="#2E2118" />
        <path d="M-58 70L0 190L62 70L30 40L-28 40Z" fill="#F4EAD2" />
        <path d="M-10 108L14 108L24 230L-18 230Z" fill="#5A1C16" /><path d="M-16 86L20 86L14 112L-10 112Z" fill="#74261E" />
        <path d="M-60 70L-6 200L-60 260L-120 120Z" fill="#3D2D20" /><path d="M64 70L10 200L64 260L126 120Z" fill="#231811" />
        {/* head */}
        <path d="M-88 -150C-92 -245 88 -250 88 -150L84 -60C78 10 40 60 0 62C-42 60 -80 10 -86 -60Z" fill="url(#mhF)" />
        <path d="M-88 -90q-22 -8 -16 24q6 30 24 30Z" fill="#D9B084" /><path d="M88 -90q22 -8 16 24q-6 30 -24 30Z" fill="#93694A" />
        {/* receding white hair and full beard */}
        <path d="M-94 -86C-108 -170 -74 -236 -20 -240C-58 -214 -74 -180 -74 -120Z" fill="#EFE7D6" /><path d="M94 -86C108 -170 74 -236 26 -240C58 -214 74 -180 74 -120Z" fill="#CFC4AE" />
        <path d="M-90 -62C-84 -30 -60 -34 -44 -36C-20 -44 22 -44 46 -36C62 -34 84 -30 88 -62C92 20 60 128 0 138C-60 128 -94 20 -90 -62Z" fill="#EFE7D6" />
        <path d="M2 -40C40 -42 70 -30 88 -56C90 24 58 126 2 137Z" fill="#CFC4AE" />
        {[-52, -30, -8, 16, 38, 58].map((x, i) => <path key={i} d={`M${x} ${4 + (i % 2) * 8}q${-x * 0.25} 50 ${-x * 0.45} 96`} stroke="#A4977F" strokeWidth={3} fill="none" opacity={0.7} />)}
        <path d="M-56 -30C-36 -52 -10 -44 0 -34C12 -44 38 -52 58 -30C36 -14 14 -18 0 -22C-14 -18 -36 -14 -56 -30Z" fill="#F8F2E4" /><path d="M-18 -12q18 10 38 0" stroke="#7A3E30" strokeWidth={5} fill="none" />
        {/* eyes, brows, nose */}
        <path d="M-62 -118q24 -16 46 -4" stroke="#D8CDB8" strokeWidth={11} fill="none" strokeLinecap="round" /><path d="M20 -122q24 -12 46 4" stroke="#BFB39C" strokeWidth={11} fill="none" strokeLinecap="round" />
        {[-38, 42].map((x) => <g key={x}><ellipse cx={x} cy={-96} rx={15} ry={9} fill="#FBF6EA" /><circle cx={x - 6 * ramp(f, T.odd - 24, T.odd - 12)} cy={-94 + 3 * ramp(f, T.odd - 24, T.odd - 12)} r={7.5} fill="#2C1C10" /><circle cx={x} cy={-95} r={27} fill="none" stroke="#5A4630" strokeWidth={4} /></g>)}
        <path d="M-11 -98q13 -9 26 0" stroke="#5A4630" strokeWidth={4} fill="none" /><path d="M4 -92q8 28 14 38q-10 10 -24 4" stroke="#8A5C3E" strokeWidth={5} fill="none" />
      </g>
      <ellipse cx={0} cy={-30} rx={196} ry={256} fill="none" stroke="#8A6636" strokeWidth={9} /><ellipse cx={0} cy={-30} rx={208} ry={268} fill="none" stroke="#8A6636" strokeWidth={2.5} />
    </g>
  );
};

const SURF = 430, MOHO = 706;
const Q: [number, number] = [240, SURF], ST = 1610;
/** Fast wave path: down, along the top of the mantle, up to the station. u in px along x. */
const deepY = (x: number) => (x < 480 ? mix(SURF, MOHO + 8, (x - 240) / 240) : x > 1370 ? mix(MOHO + 8, SURF, (x - 1370) / 240) : MOHO + 8);
const wiggle = (x0: number, x1: number, y: (x: number) => number, amp: number, k: number, f: number) => {
  const p: number[][] = [];
  for (let x = x0; x <= x1; x += 6) p.push([x, y(x) + amp * Math.sin(x * k - f * 0.5) * Math.min(1, (x - x0) / 40, (x1 - x) / 40 + 0.15)]);
  return p.length > 1 ? poly(p, false) : "";
};
const surfLine = (x: number) => SURF + 7 * Math.sin(x / 150) + 4 * Math.sin(x / 47);

const Section: React.FC<{ f: number }> = ({ f }) => {
  const three = f < T.deeper - 2;
  const slowX = three ? mix(Q[0], ST - 40, ramp(f, T.run + 2, 341, (t) => t)) : mix(Q[0], ST - 40, ramp(f, 368, 548, (t) => t));
  const fastX = three ? mix(Q[0], ST - 10, ramp(f, T.run + 2, 322, (t) => t))
    : f < T.down ? mix(240, 500, ramp(f, 368, T.down, Easing.in(Easing.quad))) : f < T.faster ? mix(500, 720, ramp(f, T.down, T.faster, (t) => t)) : mix(720, ST - 4, ramp(f, T.faster, T.end4 - 3, Easing.in(Easing.sin)));
  const lit = ramp(f, T.disc + 5, T.bottom + 8, Easing.out(Easing.quad)), q = three ? hit(f, T.run, 14) : hit(f, 366, 14);
  const arrive = hit(f, T.end4 - 4, 12) + hit(f, 322, 10);
  const back = ramp(f, T.deeper - 14, T.deeper - 2);
  const fade = 1 - ramp(f, T.bottom, T.bottom + 14);
  const crust = `M-100 ${SURF}` + Array.from({ length: 45 }, (_, i) => `L${-100 + i * 50} ${surfLine(-100 + i * 50).toFixed(1)}`).join("") + `L2100 ${MOHO}L-100 ${MOHO}Z`;
  return (
    <>
      <defs>
        <linearGradient id="mhC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#CDA768" /><stop offset="1" stopColor="#B08447" /></linearGradient>
        <linearGradient id="mhM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#A2512F" /><stop offset="1" stopColor="#6E2A1B" /></linearGradient>
        <radialGradient id="mhQ"><stop offset="0" stopColor="#FFB347" stopOpacity="0.95" /><stop offset="1" stopColor={RED} stopOpacity="0" /></radialGradient>
      </defs>
      {/* far hills, trees */}
      <path d={curve([[-100, 360], [140, 300], [420, 372], [700, 290], [980, 366], [1260, 306], [1500, 372], [1760, 300], [2050, 350]]) + `L2050 ${SURF + 20}L-100 ${SURF + 20}Z`} fill="#C9AE78" />
      <path d={curve([[-100, 400], [260, 350], [560, 408], [860, 352], [1150, 404], [1420, 360], [1720, 402], [2050, 362]]) + `L2050 ${SURF + 20}L-100 ${SURF + 20}Z`} fill="#B4975E" />
      {Array.from({ length: 34 }, (_, i) => { const x = 40 + i * 58 + 30 * random(`t${i}`), h = 26 + 26 * random(`th${i}`); return Math.abs(x - 240) < 60 || Math.abs(x - ST) < 110 ? null : <path key={i} d={`M${x} ${surfLine(x) + 4}v-${h * 0.4}M${x - h * 0.34} ${surfLine(x) - h * 0.25}L${x} ${surfLine(x) - h * 1.25}L${x + h * 0.34} ${surfLine(x) - h * 0.25}Z`} fill="#7B6A3C" stroke="#5A4A28" strokeWidth={2.5} />; })}
      <path d={crust} fill="url(#mhC)" />
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={curve(Array.from({ length: 14 }, (_, k) => [k * 160 - 80, SURF + 42 + i * 50 + 9 * Math.sin(k * 1.3 + i * 2)]))} fill="none" stroke="#7E5A2C" strokeWidth={i % 2 ? 2.5 : 4} strokeDasharray={i % 2 ? "26 14" : undefined} opacity={0.5} />)}
      {Array.from({ length: 70 }, (_, i) => { const x = random(`d${i}`) * 1960 - 20, y = SURF + 30 + random(`e${i}`) * 230; return <path key={i} d={`M${x} ${y}l${10 + 8 * random(`q${i}`)} -5`} stroke="#6B4A22" strokeWidth={3} opacity={0.4} strokeLinecap="round" />; })}
      <path d={surfaceStroke} fill="none" stroke="#4C5A2A" strokeWidth={10} />
      <rect x={-100} y={MOHO} width={2200} height={800} fill="url(#mhM)" />
      {Array.from({ length: 8 }, (_, i) => <path key={i} d={curve(Array.from({ length: 14 }, (_, k) => [k * 160 - 80, MOHO + 44 + i * 48 + 12 * Math.sin(k * 0.9 + i)]))} fill="none" stroke="#E8955A" strokeWidth={3} opacity={0.28} />)}
      {/* boundary */}
      <line x1={-100} x2={2100} y1={MOHO} y2={MOHO} stroke="#3E1A10" strokeWidth={6} opacity={0.7} />
      {lit > 0 ? <g>
        <rect x={-20} y={MOHO - 34 - 6 * Math.sin(f / 6)} width={1980 * lit} height={68 + 12 * Math.sin(f / 6)} fill="#FFC23C" opacity={0.28} />
        <rect x={-20} y={MOHO - 14} width={1980 * lit} height={28} fill="#FFC23C" opacity={0.5} />
        <rect x={-20} y={MOHO - 6} width={1980 * lit} height={12} fill="#FFF6D2" />
        {lit < 1 ? <circle cx={1960 * lit} cy={MOHO} r={34} fill="#FFF6D2" /> : null}
      </g> : null}
      {/* quake */}
      <circle cx={Q[0]} cy={Q[1]} r={60 + 90 * q} fill="url(#mhQ)" />
      {[0, 1, 2].map((i) => { const k = ((f - (three ? T.run : 366)) / 34 + i / 3) % 1; return f >= (three ? T.run : 366) && fade > 0 ? <circle key={i} cx={Q[0]} cy={Q[1]} r={30 + 190 * k} fill="none" stroke={RED} strokeWidth={6 * (1 - k)} opacity={(1 - k) * fade} /> : null; })}
      <path transform={`translate(${Q[0]} ${Q[1]}) scale(${1 + 0.35 * q}) rotate(${f / 2})`} d={poly(Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2, r = i % 2 ? 17 : 40; return [Math.cos(a) * r, Math.sin(a) * r]; }))} fill={RED} stroke="#FFF3D6" strokeWidth={4} />
      {/* station hut */}
      <g transform={`translate(${ST + 44} ${surfLine(ST)}) rotate(${arrive * 3 * Math.sin(f * 2)})`}>
        <rect x={-62} y={-96} width={124} height={100} fill="#8A5A34" stroke={INK} strokeWidth={4} /><path d="M-82 -92L0 -156L82 -92Z" fill={arrive > 0.3 ? RED : "#5E2E1E"} stroke={INK} strokeWidth={4} />
        <rect x={-18} y={-58} width={38} height={62} fill="#3A2416" /><line x1={0} x2={0} y1={-156} y2={-210} stroke={INK} strokeWidth={5} /><path d={`M0 -210q22 ${6 * Math.sin(f / 5)} 46 4v24q-24 ${-6 * Math.sin(f / 5)} -46 -4Z`} fill={RED} />
      </g>
      {/* waves with their runners */}
      {!three && fade > 0 ? <g opacity={fade} fill="none" strokeLinecap="round">
        <path d={wiggle(Q[0], slowX - 34, (x) => surfLine(x) + 34, 12, 0.1, f)} stroke="#F6E7C4" strokeWidth={13} /><path d={wiggle(Q[0], slowX - 34, (x) => surfLine(x) + 34, 12, 0.1, f)} stroke={NAVY} strokeWidth={7} />
        <path d={wiggle(Q[0], fastX, deepY, 13, 0.075, f)} stroke="#FFF1CF" strokeWidth={16} /><path d={wiggle(Q[0], fastX, deepY, 13, 0.075, f)} stroke="#E8362B" strokeWidth={9} />
      </g> : null}
      {!three && f > T.faster && f < T.end4 ? Array.from({ length: 7 }, (_, i) => <line key={i} x1={fastX - 90 - 40 * random(`l${i}`)} x2={fastX - 220 - 160 * random(`m${i}${f}`)} y1={deepY(fastX) + 24 + i * 15} y2={deepY(fastX) + 24 + i * 15 + (fastX > 1370 ? 100 : 0)} stroke="#FFE9BE" strokeWidth={5} opacity={0.75} strokeLinecap="round" />) : null}
      <g opacity={three ? 1 - back : fade * ramp(f, T.deeper - 2, T.deeper + 6)}>
        <Person x={slowX} y={surfLine(slowX)} h={138} pose="walk" t={f * (three ? 2.2 : 1.1)} outfit={Rnavy} />
        <Person x={fastX + (three ? 0 : fastX < 500 ? 34 : 0)} y={three ? surfLine(fastX) : fastX < 480 ? deepY(fastX) + 60 : fastX > 1370 ? deepY(fastX) + 20 : MOHO + 156} h={138} pose="walk" t={f * (three ? 2.8 : f > T.faster ? 3.4 : 1.8)} rot={three ? 0 : fastX < 480 ? 34 : fastX > 1400 ? -30 : 8} outfit={Rred} />
      </g>
    </>
  );
};
const surfaceStroke = "M" + Array.from({ length: 90 }, (_, i) => `${-100 + i * 25} ${surfLine(-100 + i * 25).toFixed(1)}`).join("L");

const NAME = [..."MOHOROVIČIĆ"];
export const Moho: React.FC = () => {
  const f = useCurrentFrame();
  const zoom = ramp(f, T.quake - 16, T.quake + 22), z = mix(1.02, 1.42, zoom) + 0.0005 * f;
  const focus = [mix(960, EP[0], zoom), mix(500, EP[1], zoom)], at = [mix(960, 640, zoom), mix(500, 400, zoom)];
  const turn = ramp(f, T.run - 16, T.run + 2, Easing.inOut(Easing.cubic));
  const pan = ramp(f, T.deeper - 14, T.deeper + 12), dy = mix(400, 0, pan);
  const stripY = f < T.run ? mix(810, 210, turn) : mix(210, -200, pan);
  const pen = f < T.run - 16 ? ramp(f, T.odd - 14, T.run - 14, (t) => t) * 1000 + 150 : f < T.run ? 1150 : 200 + (f - 262) * 14.7;
  const stripIn = springAt(f, T.odd - 18, 17, 130);
  const pt = m(CROATIA);
  return (
    <>
      <PaperBg />
      {f < T.run + 4 ? (
        <Stage style={{ transform: `translateY(${-turn * 1080}px)` }}>
          <g transform={`translate(${at[0]} ${at[1]}) scale(${z}) translate(${-focus[0]} ${-focus[1]})`}>
            <rect x={-500} y={-500} width={3000} height={2200} fill="#E9D3A4" />
            {Array.from({ length: 13 }, (_, i) => <line key={i} x1={mx(9 + i)} x2={mx(9 + i)} y1={-500} y2={1700} stroke="#A98955" strokeWidth={1.4} opacity={0.6} />)}
            {Array.from({ length: 10 }, (_, i) => <line key={i} y1={my(39 + i)} y2={my(39 + i)} x1={-500} x2={2500} stroke="#A98955" strokeWidth={1.4} opacity={0.6} />)}
            {/* mountains as old map hachures */}
            {Array.from({ length: 60 }, (_, i) => { const u = random(`h${i}`), x = mx(14.9 + u * 3.4 + random(`hx${i}`) * 0.6), y = my(45 - u * 2.1 + random(`hy${i}`) * 0.8); return <path key={i} d={`M${x - 15} ${y + 10}L${x} ${y - 13}L${x + 15} ${y + 10}M${x} ${y - 13}L${x + 5} ${y + 9}`} fill="none" stroke="#8A6636" strokeWidth={2.4} opacity={0.65} />; })}
            <path d={poly(m(ADRIATIC))} fill="#A9BFB4" stroke="#5F7C74" strokeWidth={3} />
            {[10, 22, 36].map((w, i) => <path key={i} d={poly(m(ADRIATIC))} fill="none" stroke="#5F7C74" strokeWidth={1.4} opacity={0.35} transform={`translate(${-w * 0.4} ${w * 0.7})`} />)}
            <path d={poly(pt)} transform="translate(8 12)" fill="#5A3A18" opacity={0.25} />
            <path d={poly(pt)} fill="#F0B79A" stroke={RED} strokeWidth={6} strokeLinejoin="round" />
            {ISLES.map((p, i) => <path key={i} d={poly(m(p))} fill="#F0B79A" stroke={RED} strokeWidth={3} strokeLinejoin="round" />)}
            <path d={curve(m([[16, 45.82], [16.4, 45.5], [17, 45.25], [18, 45.1], [19, 44.95], [20.5, 44.8]]))} fill="none" stroke="#5F7C74" strokeWidth={5} opacity={0.8} />
            {[0, 1, 2, 3].map((i) => { const k = (f - T.quake - i * 13) / 62, r = 340 * (k % 1); return k > 0 ? <circle key={i} cx={EP[0]} cy={EP[1]} r={r} fill="none" stroke={RED} strokeWidth={8 * (1 - (k % 1)) + 1} opacity={1 - (k % 1)} /> : null; })}
            {f >= T.quake ? <path transform={`translate(${EP[0]} ${EP[1]}) scale(${springAt(f, T.quake - 2) * (0.62 + 0.4 * hit(f, T.quake, 9))}) rotate(${f / 2})`} d={poly(Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2, r = i % 2 ? 17 : 42; return [Math.cos(a) * r, Math.sin(a) * r]; }))} fill={RED} stroke="#FFF3D6" strokeWidth={4} /> : null}
            <circle cx={mx(15.98)} cy={my(45.81)} r={10} fill={INK} stroke="#FFF3D6" strokeWidth={3} />
          </g>
          {/* paper frame, folds */}
          <rect x={26} y={26} width={1868} height={1028} fill="none" stroke={INK} strokeWidth={5} opacity={0.75} /><rect x={40} y={40} width={1840} height={1000} fill="none" stroke={INK} strokeWidth={2} opacity={0.6} />
          {[640, 1280].map((x) => <g key={x}><rect x={x - 26} y={0} width={26} height={1080} fill="#7A5524" opacity={0.1} /><rect x={x} y={0} width={18} height={1080} fill="#FFF8E2" opacity={0.25} /></g>)}
          <rect x={0} y={526} width={1920} height={22} fill="#7A5524" opacity={0.1} />
          <Portrait f={f} />
        </Stage>
      ) : null}
      {f > T.run - 18 ? (
        <Stage style={{ transform: `translateY(${(1 - turn) * 1080}px)` }}>
          <g transform={`translate(0 ${dy})`}><Section f={f} /></g>
        </Stage>
      ) : null}
      {f > T.odd - 20 && stripY > -160 ? (
        <Stage>
          <g transform={`translate(0 ${(1 - stripIn) * 420})`}>
            {f < T.run ? <Strip f={f} y={stripY} pen={pen} bumps={[[560, 74, RED], [860, 60, RED]]} /> : <Strip f={f} y={stripY} pen={pen} bumps={[[1080, 66, RED], [1360, 74, RED]]} />}
            {f >= T.odd && f < T.run - 8 ? <g transform={`translate(620 ${stripY}) scale(${springAt(f, T.odd, 13, 170)})`}><circle r={118} fill="#FFF" fillOpacity={0.18} stroke="#6B4A22" strokeWidth={16} /><line x1={84} y1={84} x2={170} y2={170} stroke="#4A2F14" strokeWidth={30} strokeLinecap="round" /><path d="M-78 -50A92 92 0 0 1 -20 -90" stroke="#FFF" strokeWidth={9} fill="none" opacity={0.8} /></g> : null}
            {f >= T.run ? <g>
              <line x1={1360} x2={1360} y1={stripY - 96} y2={stripY + 96} stroke={NAVY} strokeWidth={5} strokeDasharray="12 9" />
              {f >= 322 ? <line x1={1080} x2={1080} y1={stripY - 96} y2={stripY + 96} stroke={RED} strokeWidth={6} /> : null}
              {f >= T.early ? <path d={`M1350 ${stripY + 78}H${mix(1350, 1102, ramp(f, T.early, T.early + 9))}m22 -13l-22 13l22 13`} stroke={RED} strokeWidth={7} fill="none" /> : null}
            </g> : null}
          </g>
        </Stage>
      ) : null}

      <Chip x={1075} y={262} at={-20} out={T.quake - 14} size={64} serif track="0.22em" fg="#6E1711">CROATIA</Chip>
      <Chip x={1590} y={560} at={T.stamp + 2} out={T.quake + 2} size={170} serif stamp rot={-8} fg={RED} border={RED} bg="#F2E2BE">1909</Chip>
      <Chip x={640 + 20} y={214} at={T.quake + 26} out={T.run - 14} size={40} fg="#FFF3D6" bg={INK}>ZAGREB</Chip>
      <Chip x={1395} y={800} at={T.name + 2} out={T.odd - 12} size={50} fg="#FFF3D6" bg={RED}>ANDRIJA MOHOROVIČIĆ</Chip>
      <Chip x={960} y={760} at={T.odd + 8} out={T.run - 12} size={150} serif fg={RED}>?</Chip>
      <Chip x={1370} y={370} at={T.run + 8} out={T.deeper - 14} size={38} fg="#FFFFFF" bg={NAVY} align="left">EXPECTED</Chip>
      <Chip x={1062} y={376} at={T.early} out={T.deeper - 5} size={64} fg="#FFFFFF" bg={RED} align="right" rot={-3}>EARLY</Chip>
      <Chip x={760} y={576} at={T.deeper + 40} out={T.bottom - 4} size={46} fg="#FFFFFF" bg={NAVY}>SLOW</Chip>
      <Chip x={600} y={800} at={T.faster + 8} out={T.bottom - 4} size={64} fg="#FFFFFF" bg="#C8322A">FAST</Chip>
      <Chip x={960} y={600} at={T.bottom} out={T.today - 6} size={84} fg="#3A1A10" bg="#FFE7A8">BOTTOM OF THE CRUST</Chip>
      {f >= T.today - 3 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 940 }}>
          <NameFall f={f} />
        </div>
      ) : null}
    </>
  );
};

/** MOHOROVIČIĆ stands on the boundary; the last seven letters drop into the mantle one by one, MOHO grows. */
const NameFall: React.FC<{ f: number }> = ({ f }) => {
  const s0 = T.today - 3, grow = ramp(f, T.moho - 6, T.moho + 6, Easing.out(Easing.back(1.6))), step = 124;
  const inn = springAt(f, s0, 16, 170);
  const size = mix(168, 290, grow), gap = mix(step, 236, grow), x0 = mix(960 - step * 5, 960 - 236 * 1.5, grow);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 940, fontFamily: serifX, color: "#FFF6D8", lineHeight: 1 }}>
      <div style={{ position: "absolute", left: 960 - 760, top: 160 + (1 - inn) * -60, width: 1520, height: 420, borderRadius: 40, background: "rgba(74,22,12,0.94)", border: "6px solid #FFC23C", opacity: Math.min(1, inn * 2) }} />
      <svg width={1920} height={940} style={{ position: "absolute", left: 0, top: 0, opacity: grow }}><path d={`M960 586V${mix(586, 690, grow)}m-20 -22l20 22l20 -22`} stroke="#4A160C" strokeWidth={12} fill="none" strokeLinecap="round" /></svg>
      {f >= T.moho + 6 ? <div style={{ position: "absolute", left: x0 - 150, top: 370 - size * 0.54, fontSize: size, whiteSpace: "nowrap", display: "flex" }}>{NAME.slice(0, 4).map((ch, i) => <span key={i} style={{ width: 236, marginLeft: i ? 0 : 32, textAlign: "center" }}>{ch}</span>)}</div> : NAME.map((ch, i) => {
        const fall = i < 4 ? 0 : ramp(f, T.today + 8 + (10 - i) * 2.4, T.today + 24 + (10 - i) * 2.4, Easing.in(Easing.quad));
        if (fall >= 1) return null;
        return <span key={i} style={{ position: "absolute", left: x0 + i * gap - 150, width: 300, textAlign: "center", fontSize: size, top: 370 - size * 0.54, transform: `translateY(${(1 - inn) * -60 + fall * 640}px) rotate(${fall * (i % 2 ? 80 : -70)}deg)`, opacity: Math.min(1, inn * 2) * (1 - ramp(fall, 0.75, 1)) }}>{ch}</span>;
      })}
    </div>
  );
};
