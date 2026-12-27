import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { aeqd, coast, d as path } from "../../../templates/remotion/shorts/globe";
import { cue, cueEnd } from "./film";
import { Burglar, Burst, Chip, Clip, Core, Cross, Defs, Glow, Layers, Lens, Pic, Shadow, Shot, T, mix, poly, ramp, random, springAt, type Kind, type Pt } from "./kit";

const c = (p: string, n = 0) => cue("mine", p, n), e = (p: string, n = 0) => cueEnd("mine", p, n);
const K = { traced: c("traced"), back: c("back"), africa: c("africa"), oklo: c("oklo"), gabon: c("in gabon"), and: c("and inside"), found: c("they found"), same: c("same leftovers"), fuel: e("nuclear fuel"), nobody: c("nobody stole"), stole: c("stole"), it: c("it had"), burned: e("already been burned"), already: c("already") };

const FR: Pt = [4.7, 44.4], OK: Pt = [13.16, -1.4];
const GABON: Pt[] = [[9.6, 1.0], [11.3, 1.0], [11.3, 2.25], [13.3, 2.2], [13.2, 1.3], [14.2, 1.3], [14.4, -0.3], [13.9, -1.4], [14.4, -1.9], [14.2, -2.4], [12.6, -1.9], [11.8, -2.4], [11.6, -2.9], [11.1, -3.9], [9.7, -2.5], [8.8, -0.8], [9.4, 0.1]];
const Pin: React.FC<{ x: number; y: number; s: number; f: number; at: number; c: string }> = ({ x, y, s, f, at, c: col }) => { const p = springAt(f, at - 5, 13, 200); return p <= 0 ? null : <g transform={`translate(${x} ${y}) scale(${s})`}><circle r={20 + 120 * ramp(f, at, at + 16)} fill="none" stroke="#FFFFFF" strokeWidth={9} opacity={1 - ramp(f, at, at + 16)} /><ellipse rx={32 * p} ry={11 * p} fill="#000" opacity={0.35} /><g transform={`translate(0 ${-(1 - p) * 640})`}><path d="M0 0C-20 -56 -66 -84 -66 -136A66 66 0 1 1 66 -136C66 -84 20 -56 0 0Z" fill={col} stroke="#FFFFFF" strokeWidth={9} /><circle cy={-136} r={27} fill="#FFFFFF" /></g></g>; };
const MapShot: React.FC<{ f: number }> = ({ f }) => {
  const z = ramp(f, K.africa - 8, K.gabon - 2), k = Math.exp(mix(Math.log(0.215), Math.log(0.62), z)), w = (k - 0.215) / 0.405 * (0.62 / k);
  const cen: Pt = [mix(11, OK[0], w), mix(21, OK[1] + 2, w)], v = { c: [11, 20] as Pt, x: 0, y: 0, k: 1 }, pr = aeqd(v);
  const [cx, cy] = pr(cen), S = (p: Pt): Pt => { const [x, y] = pr(p); return [540 + (x - cx) * k, 800 + (y - cy) * k]; };
  const a = S(FR), b = S(OK), t = ramp(f, K.traced, K.oklo - 4), land = React.useMemo(() => coast(pr, [11, 20], 7600), []), gab = React.useMemo(() => path(GABON.map(pr)), []);
  const lit = ramp(f, K.gabon - 6, K.gabon + 6), ctl: Pt = [a[0] - 260 * (k / 0.215), (a[1] + b[1]) / 2];
  return (
    <>
      <Pic><Defs /><defs><radialGradient id="mn-sea" cx="0.5" cy="0.4" r="0.8"><stop offset="0" stopColor="#5CC4E4" /><stop offset="0.6" stopColor="#2489BE" /><stop offset="1" stopColor="#0F5A92" /></radialGradient><linearGradient id="mn-l" gradientUnits="userSpaceOnUse" x1="0" y1="-4200" x2="0" y2="5000"><stop offset="0" stopColor="#8CBF6A" /><stop offset="0.24" stopColor="#A9C46B" /><stop offset="0.36" stopColor="#EDCB82" /><stop offset="0.5" stopColor="#E8C274" /><stop offset="0.6" stopColor="#8DB457" /><stop offset="0.72" stopColor="#3F9443" /><stop offset="0.84" stopColor="#86AE55" /><stop offset="1" stopColor="#D0AA62" /></linearGradient></defs>
        <rect width={1080} height={1920} fill="url(#mn-sea)" />
        <g transform={`translate(540 800) scale(${k}) translate(${-cx} ${-cy})`}>
          <path d={land} fill="none" stroke="#C9F1FA" strokeOpacity={0.5} strokeWidth={26 / k} strokeLinejoin="round" /><path d={land} fill="#0B3A5C" opacity={0.3} transform={`translate(${12 / k} ${18 / k})`} /><path d={land} fill="url(#mn-l)" stroke="#FFF6D8" strokeWidth={5 / k} strokeLinejoin="round" />
          <path d={gab} fill="#F2602A" fillOpacity={0.15 + 0.8 * lit} stroke="#FFFFFF" strokeWidth={(3 + 6 * lit) / k} opacity={ramp(f, K.africa, K.africa + 12)} strokeLinejoin="round" />
        </g>
        <path d={`M${a[0]} ${a[1]}Q${ctl[0]} ${ctl[1]} ${b[0]} ${b[1]}`} fill="none" stroke="#5E0E08" strokeOpacity={0.4} strokeWidth={24} pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - t} strokeLinecap="round" transform="translate(6 10)" /><path d={`M${a[0]} ${a[1]}Q${ctl[0]} ${ctl[1]} ${b[0]} ${b[1]}`} fill="none" stroke="#E3281E" strokeWidth={15} pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - t} strokeLinecap="round" />
        <Pin x={a[0]} y={a[1]} s={0.75} f={f + 40} at={6} c="#2347A8" /><Pin x={b[0]} y={b[1]} s={1.1} f={f} at={K.oklo} c="#E3281E" />
      </Pic>
      {a[1] > 90 ? <T x={a[0] + 80} y={a[1] - 60} size={78} align="l" edge="#2347A8">FRANCE</T> : null}
      <T x={540} y={1130} size={210} at={K.oklo} edge="#8E1408">OKLO</T><T x={540} y={1310} size={124} at={K.gabon} color="#FFE3A8" edge="#8E1408">GABON</T>
    </>
  );
};

const KINDS: Kind[] = ["gn", "vi", "tl", "ye", "rd"];
const Match: React.FC<{ f: number }> = ({ f }) => {
  const ts = [K.same - 4, K.same + 10, K.same + 24, c("used") - 4, c("used") + 9], Y = (i: number) => 688 + i * 172;
  return (
    <>
      <Pic><Defs /><rect width={1080} height={1920} fill="#7CC8F0" /><circle cx={880} cy={90} r={70} fill="#FFE48A" />
        {Array.from({ length: 13 }, (_, i) => <g key={i} transform={`translate(${i * 92 - 10} 178) rotate(${3 * Math.sin(f / 10 + i)})`}><circle cy={-30} r={60} fill={i % 2 ? "#2F7A33" : "#4CA03E"} /><circle cx={-20} cy={-52} r={34} fill={i % 2 ? "#4CA03E" : "#74BF58"} /></g>)}
        <Layers y={180} cols={["#C4552F", "#A8431F", "#D9764A", "#B34C28", "#8E3820", "#C9673C", "#A1431F"]} hs={[190, 260, 230, 280, 260, 240, 460]} seed="mw" />
        {[[290, "a"], [790, "b"]].map(([x, id]) => <g key={id}><rect x={Number(x) - 165} y={540} width={330} height={960} rx={165} fill="#3A1408" opacity={0.35} transform="translate(0 16)" /><rect x={Number(x) - 165} y={540} width={330} height={960} rx={165} fill={id === "a" ? "#FFE9D6" : "#E3F1FA"} stroke={id === "a" ? "#7A2A14" : "#2F5E86"} strokeWidth={16} /></g>)}
        {/* what each one is: rock wall under the lens, spent fuel bundle */}
        <Lens id="mn-lens" x={290} y={360} r={150} a={-52} bg="#A8431F"><g><path d="M100 330q90 -40 190 0t220 -14v200H100Z" fill="#7A2A14" /><Glow x={290} y={380} r={130} o={0.7 + 0.2 * Math.sin(f / 5)} />{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${170 + 230 * random(`l${i}`)} ${240 + 240 * random(`m${i}`)}l22 -8l14 14l-20 12Z`} fill="#D9764A" />)}</g></Lens>
        <g transform="translate(790 352)"><rect x={-112} y={-150} width={224} height={300} rx={18} fill="#5E7C93" opacity={0.45} transform="translate(0 14)" />{[0, 1, 2, 3, 4].map((i) => <g key={i}><rect x={-104 + i * 44} y={-140} width={32} height={280} rx={14} fill="#D7DEE4" stroke="#4A5B6A" strokeWidth={5} /><rect x={-98 + i * 44} y={-130} width={8} height={260} rx={4} fill="#FFFFFF" /></g>)}{[-104, -10, 84].map((y) => <rect key={y} x={-122} y={y} width={244} height={26} rx={8} fill="#8FA3B4" stroke="#4A5B6A" strokeWidth={5} />)}</g>
        {KINDS.map((k, i) => { const a = springAt(f, K.found - 24 + i * 5, 13, 200), m = ts[i], s = springAt(f, m, 12, 210), on = f >= m; return <g key={k}>
          <Core x={290} y={Y(i)} r={(68 - i * 2) * a} k={k} n={19} seed={`mm${i}`} f={f} />
          {on ? <><Core x={mix(1200, 790, Math.min(1.02, s))} y={Y(i)} r={68 - i * 2} k={k} n={19} seed={`mm${i}`} f={f} /><path d={`M${396} ${Y(i) - 12}H${396 + 288 * ramp(f, m + 4, m + 11)}M${396} ${Y(i) + 14}H${396 + 288 * ramp(f, m + 4, m + 11)}`} stroke="#FFFFFF" strokeWidth={13} strokeLinecap="round" /><Burst x={790} y={Y(i)} f={f} at={m + 7} r={92} c="#FFE48A" /></> : <circle cx={790} cy={Y(i)} r={62} fill="none" stroke="#2F5E86" strokeWidth={7} strokeDasharray="18 14" opacity={0.7} />}
        </g>; })}
      </Pic>
      <Chip x={290} y={556} text="OKLO ROCK" at={K.found - 14} size={48} bg="#7A2A14" /><Chip x={790} y={556} text="USED FUEL" at={c("used") - 3} size={48} bg="#2F5E86" />
    </>
  );
};

const NoThief: React.FC<{ f: number }> = ({ f }) => {
  const g = f - K.nobody, fade = 1 - ramp(f, K.stole + 18, K.it - 2);
  return (
    <Pic><Defs /><rect width={1080} height={1920} fill="#8FD3F2" /><circle cx={540} cy={760} r={620} fill="#FFF3C8" opacity={0.55} />
      {Array.from({ length: 15 }, (_, i) => <g key={i} transform={`translate(${i * 80 - 20} 1250) scale(1.5) rotate(${3 * Math.sin(f / 10 + i)})`}><circle cy={-40} r={60} fill={i % 2 ? "#2F7A33" : "#4CA03E"} /><circle cx={-20} cy={-62} r={34} fill={i % 2 ? "#4CA03E" : "#74BF58"} /></g>)}
      <Layers y={1240} cols={["#C4552F", "#A8431F", "#D9764A"]} hs={[180, 240, 500]} seed="nt" />
      <g opacity={fade}><Shadow x={540} y={1262} rx={300} ry={40} /><Burglar x={560} y={1262} h={960} walk={g < 8 ? g : 8} glow={0.4} /></g>
      <Cross x={540} y={790} r={330} f={f} at={K.stole - 3} w={84} n={6} />
    </Pic>
  );
};

const Burned: React.FC<{ f: number }> = ({ f }) => {
  const g = f - K.it;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${1.75 + 0.0022 * g}) translateY(-130px)`, transformOrigin: "548px 1000px" }}><Sequence from={K.it - 6}><Clip name="land" offset={8} /></Sequence></AbsoluteFill>
      <Pic><Defs />{Array.from({ length: 46 }, (_, i) => { const q = (n: number) => random(`as${i}-${n}`), p = (q(0) + f * (0.006 + 0.006 * q(1))) % 1; return <path key={i} d={poly([[-13, -4], [4, -11], [14, 2], [-2, 10]])} transform={`translate(${1080 * q(2) + 40 * Math.sin(p * 8 + i)} ${mix(1560, 260, p)}) rotate(${f * 3 + i * 40}) scale(${0.5 + 1.1 * q(3)})`} fill={i % 3 ? "#D8DEE4" : "#6FB6FF"} opacity={0.75 * Math.sin(Math.PI * p)} />; })}</Pic>
      <T x={540} y={250} size={150} at={K.already - 1} edge="#0A2C66">ALREADY</T><T x={540} y={410} size={170} at={c("been burned") + 1} color="#9FE4FF" edge="#0A2C66">BURNED</T>
    </AbsoluteFill>
  );
};

export const Mine: React.FC = () => {
  useCurrentFrame();
  return (
    <AbsoluteFill>
      <Shot a={0} b={K.and + 6}>{(f) => <MapShot f={f} />}</Shot>
      <Shot a={K.and - 1} b={K.nobody + 6} enter="iris" ox={540} oy={800}>{(f) => <Match f={f} />}</Shot>
      <Shot a={K.nobody - 5} b={K.it + 6} enter="up">{(f) => <NoThief f={f} />}</Shot>
      <Shot a={K.it - 6} b={400} enter="iris" ox={540} oy={900}>{(f) => <Burned f={f} />}</Shot>
    </AbsoluteFill>
  );
};
