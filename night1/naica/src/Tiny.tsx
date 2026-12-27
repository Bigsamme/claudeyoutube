import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Person } from "../../../templates/remotion/Person";
import { CaptionShade } from "../../../templates/remotion/Film";
import { cue, cueEnd } from "./film";
import { Beam, Bg, Cam, Cavern, Chip, Clip, Cluster, Facets, Flash, Motes, Pic, Pt, Shot, Tones, hit, in2, jag, lin, mix, out3, poly, ramp, springAt } from "./kit";

const c = (p: string, n = 0) => cue("tiny", p, n), e = (p: string, n = 0) => cueEnd("tiny", p, n);
const T = { did: c("did"), the: c("the crystals"), map: c("this is"), cave: c("cave of"), three: c("three hundred"), m: e("three hundred meters"), mount: c("mountain"), naica: c("naica"), long: c("the longest"), eleven: e("over eleven meters"), about: c("that's about"), bus: c("city"), end: 489 };
export const HELMET = { jacket: "#FF6A1F", pants: "#D9500F", hat: "#FFFFFF", skin: "#E2A37C" };

/** Drawn version of the hook shot, used until the plate exists. */
export const DrawnCave: React.FC<{ f: number; tone?: "warm" | "white" | "teal"; people?: boolean }> = ({ f, tone = "warm", people = true }) => (
  <>
    <Bg c={tone === "warm" ? "radial-gradient(circle at 50% 45%, #FFD595, #D8662A 55%, #6E2A12)" : tone === "white" ? "radial-gradient(circle at 50% 45%, #FFFFFF, #BFD9E8 55%, #5D7F95)" : "radial-gradient(circle at 50% 35%, #9CF2EA, #1B96A0 55%, #06495A)"} />
    <Pic><Tones />
      <Cluster x={540} y={-20} r={520} n={9} h={760} rot={180} tone={tone} seed="dt" o={0.7} />
      <Beam x={900 - f * 0.3} y={1500} w={170} len={1500} rot={-34} tone={tone} seed="d1" /><Beam x={150 - f * 0.3} y={1500} w={150} len={1400} rot={30} tone={tone} seed="d2" />
      <Beam x={-120 - f * 0.6} y={1240} w={210} len={1700} rot={80} tone={tone} seed="d3" />
      {people ? <><Person x={470 + f * 0.7} y={1010 - f * 0.12} h={150} pose="walk" t={f} outfit={HELMET} /><Person x={320 + f * 0.7} y={1036 - f * 0.12} h={150} pose="walk" t={f + 9} outfit={HELMET} /></> : null}
      <Cluster x={540 - f * 0.9} y={1960} r={620} n={9} h={620} tone={tone} seed="db" /><Motes f={f} c="#FFF3D8" />
    </Pic>
  </>
);

/** Toy shrink ray, muzzle at 0,0, pointing left. */
const RayGun: React.FC<{ glow: number; f: number }> = ({ glow, f }) => (
  <g>
    <path d="M 270 60 L 330 60 L 400 270 L 300 290 z" fill="#3A4668" /><path d="M 300 90 L 330 88 L 384 256 L 344 264 z" fill="#55658F" />
    <path d="M 238 70 q 10 70 56 62" fill="none" stroke="#2A3350" strokeWidth={14} />
    <path d="M 150 -70 Q 300 -110 430 -40 Q 480 0 430 44 Q 300 104 150 70 Q 120 0 150 -70 z" fill="#E23B4E" /><path d="M 170 -62 Q 300 -96 420 -34 Q 300 -60 166 -26 z" fill="#FF8E94" />
    <path d="M 430 -40 L 520 -84 Q 486 0 520 84 L 430 44 z" fill="#B3243A" />
    <rect x={40} y={-26} width={116} height={52} rx={10} fill="#D8E0EC" /><rect x={40} y={-26} width={116} height={18} rx={9} fill="#FFFFFF" />
    {[66, 98, 130].map((x, i) => <ellipse key={x} cx={x} cy={0} rx={10} ry={54 - i * 4} fill={i % 2 ? "#FFC53A" : "#2F8FD0"} />)}
    <circle cx={22} cy={0} r={30} fill="#FFC53A" /><circle cx={22} cy={0} r={18} fill="#C9FFB8" /><circle cx={6} cy={0} r={50 + 10 * Math.sin(f)} fill="#8CFF7A" opacity={0.4 * glow} />
    <circle cx={300} cy={-2} r={34} fill="#2A3350" /><circle cx={300} cy={-2} r={26} fill="#9DF7FF" /><path d="M 300 -2 L 316 -18" stroke="#E23B4E" strokeWidth={6} strokeLinecap="round" />
  </g>
);

const Hook: React.FC<{ f: number }> = ({ f }) => {
  const inn = springAt(f, 86, 15, 150), out = ramp(f, 119, 128, in2), x = mix(1150, 505, inn) + out * 900, y = 560 - out * 200, glow = ramp(f, 93, 97) * (1 - ramp(f, T.did, T.did + 4));
  const X = (i: number) => ramp(f, T.did - 1 + i * 3, T.did + 3 + i * 3, lin);
  return (
    <>
      <Clip name="cave" offset={45} alt={<DrawnCave f={f} />} />
      <CaptionShade strength={0.45} color="60,20,4" />
      {f > 84 && f < 130 ? <Pic>
        <g transform={`translate(${x} ${y}) rotate(${-46 + 6 * hit(f, 94, 5)}) scale(1.02)`}>
          {glow > 0 ? [0, 1, 2, 3, 4].map((i) => { const q = ((f * 0.13 + i / 5) % 1); return <path key={i} d={`M ${-20 - q * 430} ${-26 - q * 90} Q ${-60 - q * 430} 0 ${-20 - q * 430} ${26 + q * 90}`} fill="none" stroke="#9CFF7E" strokeWidth={14} strokeLinecap="round" opacity={glow * (1 - q * 0.7)} />; }) : null}
          <RayGun glow={glow} f={f} />
        </g>
        <g transform={`translate(${x + 205 + hit(f, T.did, 4) * 14 * Math.sin(f * 3)} ${y - 212})`} fill="none" stroke="#FFFFFF" strokeLinecap="round">
          {[["M -230 -230 L 230 230", 0], ["M 230 -230 L -230 230", 1]].map(([d, i]) => X(i as number) > 0 ? <g key={i}><path d={d as string} strokeWidth={92} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - X(i as number)} /><path d={d as string} stroke="#E5262B" strokeWidth={62} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - X(i as number)} /></g> : null)}
        </g>
      </Pic> : null}
    </>
  );
};

const MX: Pt[] = [[-117.1, 32.5], [-116, 30.5], [-115, 28.5], [-114.1, 28], [-115, 27.8], [-113.5, 26.7], [-112.2, 25.5], [-112, 24.6], [-110, 22.9], [-109.5, 23.4], [-110.6, 24.7], [-111.4, 26.2], [-112.8, 28], [-114.6, 30], [-114.8, 31.7], [-113.1, 31.2], [-112.2, 29.3], [-110.6, 27.9], [-109.3, 26.3], [-108, 25], [-106.5, 23.3], [-105.6, 21.9], [-105.6, 20.4], [-104.4, 19.1], [-102.2, 17.9], [-99.8, 16.7], [-97, 15.8], [-95, 16.1], [-94, 16.1], [-92.3, 14.5], [-92.2, 15.2], [-91.7, 16.1], [-90.4, 16.1], [-91, 17.2], [-90.9, 17.8], [-89.1, 17.8], [-88.3, 18.5], [-87.5, 19.5], [-86.8, 21.4], [-88.5, 21.5], [-90.3, 21.1], [-90.6, 19.8], [-91.8, 18.6], [-94.3, 18.2], [-95.9, 18.9], [-97.3, 20.8], [-97.8, 22.5], [-97.2, 25.8], [-99.1, 26.4], [-100.5, 28.6], [-101.4, 29.8], [-102.7, 29.7], [-103.2, 29], [-104.5, 29.7], [-106.4, 31.7], [-108.2, 31.8], [-108.2, 31.3], [-111, 31.3], [-114.8, 32.5]];
const US: Pt[] = [[-117.1, 32.5], [-114.8, 32.5], [-111, 31.3], [-108.2, 31.3], [-108.2, 31.8], [-106.4, 31.7], [-104.5, 29.7], [-103.2, 29], [-102.7, 29.7], [-101.4, 29.8], [-100.5, 28.6], [-99.1, 26.4], [-97.2, 25.8], [-97.4, 27.8], [-95, 29.2], [-91.5, 29.3], [-89.2, 29.2], [-89, 30.3], [-84.5, 29.9], [-82.7, 28], [-81.2, 25.3], [-80.2, 26.5], [-81.4, 31], [-76, 35], [-74, 41], [-74, 60], [-130, 60], [-124, 45], [-122, 37], [-118.4, 34]];
const CA: Pt[] = [[-92.3, 14.5], [-92.2, 15.2], [-91.7, 16.1], [-90.4, 16.1], [-91, 17.2], [-90.9, 17.8], [-89.1, 17.8], [-88.3, 18.5], [-88.8, 16], [-83.3, 15], [-83.7, 11], [-80, 9], [-77, 8], [-78, 7], [-82.5, 8], [-85.8, 10.5], [-87.6, 13]];
export const mapXY = ([lo, la]: Pt, s: number): Pt => [(lo + 102.5) * 0.913 * s, (24 - la) * s * 1.03];
export const MapMx: React.FC<{ s: number }> = ({ s }) => (
  <g strokeLinejoin="round">
    {[US, CA].map((p, i) => <path key={i} d={poly(p.map((q) => mapXY(q, s)))} fill="#D9C9A0" stroke="#F6EBCB" strokeWidth={s * 0.12} />)}
    <path d={poly(MX.map((q) => mapXY(q, s)))} transform={`translate(${s * 0.16} ${s * 0.24})`} fill="#0A4F7A" opacity={0.45} />
    <path d={poly(MX.map((q) => mapXY(q, s)))} fill="#4FA64B" stroke="#F3FFD9" strokeWidth={s * 0.16} />
    {[[-106.5, 27.5], [-105, 25], [-108, 29.3], [-100.4, 24.5], [-99.8, 22], [-101, 19.4], [-98.5, 19], [-96.8, 17], [-104, 23]].map((q, i) => { const [x, y] = mapXY(q as Pt, s), k = s * 0.55; return <g key={i}><path d={`M ${x - k} ${y + k * 0.6} L ${x} ${y - k * 0.8} L ${x + k} ${y + k * 0.6} z`} fill="#2E7A3A" /><path d={`M ${x} ${y - k * 0.8} L ${x + k} ${y + k * 0.6} L ${x + k * 0.1} ${y + k * 0.6} z`} fill="#1F5C30" /></g>; })}
  </g>
);
export const Pin: React.FC<{ x: number; y: number; s: number; c?: string }> = ({ x, y, s, c = "#E5262B" }) => s <= 0.01 ? null : <g transform={`translate(${x} ${y}) scale(${s})`}><ellipse cx={0} cy={2} rx={26} ry={9} fill="#000" opacity={0.3} /><path d="M 0 0 Q -52 -64 -52 -104 A 52 52 0 0 1 52 -104 Q 52 -64 0 0 z" fill={c} stroke="#FFFFFF" strokeWidth={7} /><circle cx={0} cy={-104} r={20} fill="#FFFFFF" /></g>;

const MapShot: React.FC<{ f: number }> = ({ f }) => {
  const z = 1 + 0.12 * ramp(f, T.map, T.map + 24, out3) + 9 * ramp(f, 226, 243, in2), [nx, ny] = mapXY([-105.5, 27.85], 38), k = ramp(f, 222, 240), pin = springAt(f, 199, 12, 200);
  return (
    <>
      <Bg c="radial-gradient(circle at 45% 45%, #4FB6E0, #1E7FBE 60%, #0F5A96)" />
      <Pic>
        {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M ${((i * 397) % 1000)} ${180 + i * 104 + 6 * Math.sin(f / 9 + i)} q 24 -16 48 0 t 48 0`} fill="none" stroke="#FFFFFF" strokeWidth={5} opacity={0.35} strokeLinecap="round" />)}
        <Cam x={mix(0, nx, k)} y={mix(0, ny, k)} s={z} ty={820}><MapMx s={38} />
          <Pin x={nx} y={ny - (1 - pin) * 500} s={0.95 * Math.min(1, pin * 3) / Math.sqrt(z)} /></Cam>
        {f > 206 ? [0, 1].map((i) => { const q = ((f - 206 - i * 9) / 18); return q > 0 && q < 1 ? <circle key={i} cx={540 + (nx) * z * (1 - k)} cy={820 + ny * z * (1 - k)} r={30 + q * 170} fill="none" stroke="#FFFFFF" strokeWidth={10 * (1 - q)} /> : null; }) : null}
      </Pic>
    </>
  );
};

const LAY: [number, string][] = [[640, "#C99355"], [790, "#A8713F"], [960, "#8D5A34"], [1130, "#704226"], [1330, "#593220"], [1560, "#432417"]];
const MountainShot: React.FC<{ f: number }> = ({ f }) => {
  const top = 640, bot = 1235, drop = ramp(f, T.three - 6, T.m - 3, (t) => 1 - (1 - t) ** 2), y = mix(top, bot, drop), lit = ramp(f, T.m - 2, T.m + 9), cam = 1.32 - 0.32 * ramp(f, 236, 254, out3) + 0.05 * ramp(f, T.m, T.long, lin);
  return (
    <>
      <Bg c="linear-gradient(#4FA9DE, #BFE4F2 24%, #F8E3B8 36%)" />
      <Pic><Tones />
        <circle cx={860} cy={210} r={72} fill="#FFF3B8" /><circle cx={860} cy={210} r={120} fill="#FFF3B8" opacity={0.3} />
        <Cam x={540} y={900} s={cam} ty={900}>
          <path d="M -300 660 L -120 520 L 60 590 L 200 470 L 380 600 L 760 560 L 930 450 L 1160 590 L 1400 540 V 800 H -300 z" fill="#C79A83" opacity={0.7} />
          <path d="M -300 690 L -60 640 L 110 560 L 230 420 L 330 330 L 430 215 L 520 268 L 610 190 L 720 330 L 800 395 L 900 520 L 1040 610 L 1400 680 V 2100 H -300 z" fill="#B4764A" />
          <path d="M 430 215 L 520 268 L 480 400 L 560 520 L 500 640 L 230 640 L 330 480 L 300 370 z" fill="#D79A66" /><path d="M 610 190 L 720 330 L 800 395 L 900 520 L 1040 610 L 700 640 L 760 480 L 650 350 z" fill="#8A5433" />
          {LAY.map(([ly, col], i) => <path key={i} d={`M -300 ${ly} ${Array.from({ length: 13 }, (_, k) => `L ${-300 + k * 140} ${ly + 16 * Math.sin(k * 1.3 + i * 2)}`).join(" ")} V 2200 H -300 z`} fill={col} />)}
          {Array.from({ length: 46 }, (_, i) => { const q = (n: number) => ((i * 0.618 * (n + 1) + n * 0.37) % 1); return <path key={i} d={`M ${-250 + q(0) * 1600} ${700 + q(1) * 1200} l ${20 + q(2) * 40} ${-6 + q(3) * 12} l ${10} ${14} l ${-30 - q(2) * 30} ${4} z`} fill={i % 2 ? "#FFFFFF" : "#1C0E08"} opacity={0.1} />; })}
          {[90, 170, 960, 1030].map((x, i) => <g key={x} transform={`translate(${x} ${640 + (i % 2) * 14}) scale(${1 + (i % 2) * 0.3})`}><path d="M 0 0 V -70 M 0 -26 h -20 v -22 M 0 -36 h 20 v -20" stroke="#3F7F3B" strokeWidth={14} strokeLinecap="round" fill="none" /></g>)}
          {/* shaft, headframe, lift */}
          <rect x={516} y={top - 10} width={48} height={bot - top + 60} fill="#1A0F0A" /><path d={`M 540 ${top - 150} V ${y}`} stroke="#E9EEF2" strokeWidth={4} />
          <path d="M 470 640 L 522 480 H 558 L 610 640 M 486 590 H 594 M 504 535 H 576" fill="none" stroke="#3A4658" strokeWidth={13} strokeLinejoin="round" /><circle cx={540} cy={478} r={34} fill="#3A4658" /><circle cx={540} cy={478} r={22} fill="#FFC53A" /><path d={`M 540 456 V 500 M 518 478 H 562`} transform={`rotate(${f * 17} 540 478)`} stroke="#3A4658" strokeWidth={6} />
          <Cavern id="mcv" x={540} y={1390} w={820} h={360} lit={0.06 + 0.94 * lit} f={f} />
          {lit > 0 ? <ellipse cx={540} cy={1390} rx={560} ry={300} fill="#FFB45E" opacity={0.16 * lit * (1 + 0.1 * Math.sin(f / 4))} /> : null}
          <g transform={`translate(540 ${y})`}><rect x={-25} y={-52} width={50} height={56} rx={6} fill="#FFC53A" stroke="#7A4A10" strokeWidth={5} /><rect x={-14} y={-42} width={28} height={26} fill="#FFFBE0" /></g>
          {/* depth line */}
          <g stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round"><path d={`M 660 ${top + 4} V ${y}`} />{[0, 1, 2, 3].map((i) => { const ty = mix(top + 4, bot, i / 3); return ty <= y + 2 ? <path key={i} d={`M 640 ${ty} H 680`} /> : null; })}</g>
        </Cam>
        <Motes f={f} n={10} c="#FFF6DA" o={0.4} />
      </Pic>
      <Chip x={795} y={930} text={`${Math.round(300 * drop)} m`} at={T.three - 4} size={104} bg="#FFF6E2" ink="#5A2A10" />
      <Chip x={480} y={150} text="NAICA, MEXICO" at={T.naica - 2} size={76} bg="#A3271C" ink="#FFFFFF" border="#FFE3B8" />
      <Flash f={f} at={T.m} k={0.25} c="#FFD9A0" />
    </>
  );
};

const PX = 79; // px per metre in the bus picture
const Bus: React.FC<{ x: number; y: number; f: number; v: number }> = ({ x, y, f, v }) => {
  const w = 12 * PX, h = 3 * PX;
  const wheel = (cx: number) => <g key={cx} transform={`translate(${cx} -34) rotate(${v})`}><circle r={39} fill="#1C2230" /><circle r={21} fill="#C9D2DE" />{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={12 * Math.cos((a * Math.PI) / 180)} cy={12 * Math.sin((a * Math.PI) / 180)} r={3.6} fill="#4A5568" />)}</g>;
  return (
    <g transform={`translate(${x} ${y + 1.6 * Math.sin(f * 1.3)})`}>
      <ellipse cx={w / 2} cy={6} rx={w * 0.52} ry={20} fill="#000" opacity={0.35} />
      <path d={`M 14 -40 V ${-h + 34} Q 16 ${-h} 54 ${-h} H ${w - 40} Q ${w - 4} ${-h} ${w - 2} ${-h + 44} V -40 Q ${w - 2} -26 ${w - 20} -26 H 34 Q 14 -26 14 -40 z`} fill="#F2B51D" />
      <rect x={14} y={-104} width={w - 16} height={22} fill="#FFFFFF" /><rect x={14} y={-82} width={w - 16} height={10} fill="#C8342B" /><path d={`M 50 ${-h + 8} H ${w - 50}`} stroke="#FFE48A" strokeWidth={8} strokeLinecap="round" />
      {Array.from({ length: 7 }, (_, i) => <g key={i}><rect x={44 + i * 108} y={-h + 34} width={94} height={84} rx={10} fill="#22405C" /><path d={`M ${60 + i * 108} ${-h + 112} l 40 -74 h 22 l -40 74 z`} fill="#9FD3F0" opacity={0.5} />{i % 2 ? <><circle cx={92 + i * 108} cy={-h + 78} r={15} fill="#C78E6A" /><path d={`M ${68 + i * 108} ${-h + 118} q 24 -34 48 0 z`} fill={["#4E8BD0", "#D05A8A", "#58A66B"][i % 3]} /></> : null}</g>)}
      <rect x={w - 146} y={-h + 34} width={70} height={h - 66} rx={8} fill="#22405C" /><path d={`M ${w - 111} ${-h + 34} V -32`} stroke="#F2B51D" strokeWidth={6} />
      <path d={`M ${w - 60} ${-h + 34} H ${w - 26} Q ${w - 6} ${-h + 36} ${w - 4} ${-h + 60} V ${-h + 128} H ${w - 60} z`} fill="#2F5C80" /><circle cx={w - 18} cy={-62} r={12} fill="#FFFBD0" /><rect x={14} y={-66} width={12} height={22} fill="#E5262B" />
      {wheel(190)}{wheel(w - 230)}
    </g>
  );
};
const SizeShot: React.FC<{ f: number }> = ({ f }) => {
  const bl = 11.4 * PX, x0 = 90, t = ramp(f, T.long + 4, T.eleven - 5, (u) => 1 - (1 - u) ** 2.2), drv = ramp(f, T.about + 4, T.bus + 4, out3), bx = mix(-1150, x0 - 24, drv), by = 860, gl = ramp(f, T.bus + 2, T.bus + 12);
  return (
    <>
      <Bg c="linear-gradient(#5A2411, #B9572A 34%, #F0A35A 58%, #7A3A1C 78%, #3E1C10)" />
      <Pic><Tones />
        <Facets seed="sz" ny={7} h={760} cols={["#7E3A1C", "#96491F", "#A9562A", "#6B2F17"]} />
        <ellipse cx={540} cy={760} rx={760} ry={420} fill="#FFC27A" opacity={0.35} />
        <Cluster x={200} y={-10} r={260} n={6} h={470} rot={176} seed="s1" /><Cluster x={860} y={-10} r={280} n={7} h={560} rot={186} seed="s2" /><Beam x={-60} y={620} w={90} len={640} rot={52} seed="s8" o={0.9} /><Beam x={1140} y={560} w={100} len={560} rot={-58} seed="s9" o={0.9} />
        {/* floor */}
        <path d={`M -10 ${by + 34} ${jag(-10, by + 34, 1090, by + 20, 16, 12, "fl").map(([x, y]) => `L ${x} ${y}`).join(" ")} V 1930 H -10 z`} fill="#8A4421" /><Facets seed="lg" y={by + 40} h={500} ny={5} nx={9} cols={["#8A4421", "#9E5129", "#77391B", "#B0622F"]} /><rect x={-10} y={by + 36} width={1100} height={90} fill="#2A0F06" opacity={0.3} /><path d="M -10 1330 H 1090 V 1930 H -10 z" fill="#4A4F5C" /><path d="M -10 1330 H 1090 v 20 H -10 z" fill="#A8AEBB" />
        {Array.from({ length: 7 }, (_, i) => <rect key={i} x={-40 + i * 190} y={1505} width={110} height={16} rx={6} fill="#F4F0DA" opacity={0.85} />)}
        <Cluster x={60} y={by + 60} r={130} n={6} h={190} seed="s3" /><Cluster x={1010} y={by + 60} r={150} n={7} h={230} seed="s4" />
        {/* the crystal */}
        <ellipse cx={540} cy={by + 26} rx={470} ry={20} fill="#2A0F06" opacity={0.45} />
        <Beam x={x0} y={by - 58} w={150} len={bl} rot={90} seed="hero" shine={ramp(f, T.eleven - 4, T.eleven + 16, lin)} />
        <Person x={330} y={by - 124} h={1.8 * PX} pose="walk" t={f} outfit={HELMET} />
        <Person x={870} y={by - 112} h={1.8 * PX} pose="point" t={f} flip outfit={HELMET} />
        {/* tape */}
        {t > 0 ? <g><rect x={x0} y={by + 44} width={bl * t} height={46} fill="#FFD52E" stroke="#8A5A00" strokeWidth={4} />{Array.from({ length: 23 }, (_, i) => (i * 0.5) * PX <= bl * t ? <rect key={i} x={x0 + i * 0.5 * PX - 2} y={by + 46} width={4} height={i % 2 ? 16 : 28} fill="#3A2600" /> : null)}
          <g transform={`translate(${x0 + bl * t} ${by + 66}) rotate(${t * 500})`}><circle r={50} fill="#D8342A" stroke="#7E1410" strokeWidth={5} /><circle r={26} fill="#FFFFFF" /><path d="M -14 0 H 14 M 0 -14 V 14" stroke="#7E1410" strokeWidth={6} /></g></g> : null}
        <Cluster x={130} y={1345} r={150} n={6} h={250} seed="s5" /><Cluster x={960} y={1345} r={170} n={7} h={300} seed="s6" />
        {[x0, x0 + bl].map((x) => <path key={x} d={`M ${x} ${by + 60} V ${by + 60 + (1290 - by) * gl}`} stroke="#FFFFFF" strokeWidth={7} strokeDasharray="22 16" strokeLinecap="round" opacity={0.95} />)}
        <Bus x={bx} y={1470} f={f} v={bx * 1.5} />
        {f < T.bus && drv > 0 ? [0, 1, 2].map((i) => <path key={i} d={`M ${bx - 40 - i * 60} ${1290 + i * 60} h -170`} stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" opacity={0.6 * (1 - drv)} />) : null}
        <Motes f={f} c="#FFE7BE" />
      </Pic>
      <Chip x={600} y={520} text={`${(11.4 * t).toFixed(1)} m`} at={T.long + 5} size={128} bg="#FFF6E2" ink="#6A2A0C" />
      <Chip x={540} y={1130} text="CITY BUS" at={T.bus - 1} size={72} bg="#1B2A44" ink="#FFD95A" />
    </>
  );
};

export const Tiny: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#7A3414" }}>
      <Shot a={0} b={T.map + 10}>{() => <Hook f={f} />}</Shot>
      <Shot a={T.map} b={250} enter="up" n={9}>{() => <MapShot f={f} />}</Shot>
      <Shot a={238} b={T.long + 9} enter="zoom" n={12} oy={620}>{() => <MountainShot f={f} />}</Shot>
      <Chip x={540} y={180} text="CAVE OF CRYSTALS" at={T.cave - 1} out={T.mount} size={74} bg="#7A2C10" ink="#FFF1DA" border="#FFC98A" />
      <Shot a={T.long - 3} b={T.end} enter="iris" n={10} oy={1390}>{() => <SizeShot f={f} />}</Shot>
    </AbsoluteFill>
  );
};
