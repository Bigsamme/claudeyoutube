import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { cue } from "./film";
import { Beam, Bg, Chip, Finger, Motes, Pic, Pt, Shot, Spark, TAU, Tones, clamp01, in2, lin, mix, out3, poly, ramp, random, springAt } from "./kit";

const c = (p: string, n = 0) => cue("soft", p, n);
const T = { weird: c("weird"), soft: c("soft"), made: c("they're made"), sel: c("selenite"), gyp: c("gypsum"), same: c("that's the same"), min: c("mineral"), dry: c("drywall"), you: c("you could"), scr: c("scratch"), nail: c("fingernail") };

/** Bright workshop: window, pegboard, bench. */
const Workshop: React.FC<{ f: number; bench?: number }> = ({ f, bench = 1360 }) => (
  <>
    <Bg c="linear-gradient(120deg, #F7FBFE, #D3E8F5 55%, #A9CFE6)" />
    <Pic>
      <g opacity={0.9}><rect x={70} y={120} width={430} height={600} rx={18} fill="#FFFFFF" /><rect x={96} y={146} width={378} height={548} fill="#8FD0F2" /><path d="M 96 560 q 90 -80 190 -20 t 188 -10 V 694 H 96 z" fill="#8CC87A" /><circle cx={390} cy={250} r={44} fill="#FFF6C9" /><path d="M 285 146 V 694 M 96 420 H 474" stroke="#FFFFFF" strokeWidth={20} /></g>
      <path d="M 96 700 L 474 700 L 1080 1500 V 1920 H 560 z" fill="#FFFFFF" opacity={0.28} />
      <rect x={600} y={190} width={430} height={500} rx={14} fill="#C9A36C" /><g fill="#8E6B3C">{Array.from({ length: 48 }, (_, i) => <circle key={i} cx={630 + (i % 8) * 53} cy={222 + Math.floor(i / 8) * 82} r={5} />)}</g>
      <g strokeLinecap="round" fill="none"><path d="M 690 270 V 520" stroke="#A33B2C" strokeWidth={30} /><path d="M 644 270 H 742" stroke="#5B6675" strokeWidth={50} strokeLinecap="butt" /><path d="M 820 250 V 380" stroke="#E0A21C" strokeWidth={34} /><path d="M 820 390 V 560" stroke="#8C98A6" strokeWidth={14} /><path d="M 930 520 V 330" stroke="#6D7B8A" strokeWidth={26} /><path d="M 900 300 q 30 50 60 0" stroke="#6D7B8A" strokeWidth={24} /></g>
      <path d={`M -10 ${bench} H 1090 V 1930 H -10 z`} fill="#C58F58" /><path d={`M -10 ${bench} H 1090 v 34 H -10 z`} fill="#E6BB86" />
      {[90, 210, 330, 460].map((d, i) => <path key={i} d={`M -10 ${bench + d} q 300 ${i % 2 ? 26 : -22} 560 4 t 560 -6`} fill="none" stroke="#9A6736" strokeWidth={5} opacity={0.5} />)}
      <Motes f={f} n={20} c="#FFFFFF" o={0.9} up={0.4} />
    </Pic>
  </>
);

/** Selenite prism turning about its own long axis. a in radians. */
const Turning: React.FC<{ x: number; y: number; w: number; h: number; a: number; press?: number }> = ({ x, y, w, h, a, press = 0 }) => {
  const R = Array.from({ length: 6 }, (_, i) => { const q = a + (i / 6) * TAU + (i % 2 ? 0.16 : -0.16); return [Math.cos(q) * w * 0.5, Math.sin(q)] as Pt; });
  const px = Math.cos(a + 0.7) * w * 0.16, shade = ["#7FA8C2", "#B9D6E6", "#E4F2F9", "#FFFFFF"];
  const col = (l: number) => { const k = clamp01(l) * 3, i = Math.min(2, Math.floor(k)), g = (s: string, n: number) => parseInt(s.slice(1 + n * 2, 3 + n * 2), 16); return `rgb(${[0, 1, 2].map((n) => Math.round(mix(g(shade[i], n), g(shade[i + 1], n), k - i))).join(",")})`; };
  const dent = (px2: number, yy: number) => px2 - press * 46 * Math.exp(-(((yy + h * 0.52) / (h * 0.16)) ** 2)) * (px2 > 0 ? 1 : 0.35);
  const side = (X: number, y0: number, y1: number) => Array.from({ length: 13 }, (_, k) => { const yy = mix(y0, y1, k / 12); return [dent(X, yy), yy] as Pt; });
  return (
    <g transform={`translate(${x} ${y})`} strokeLinejoin="round">
      {R.map((p, i) => ({ p, q: R[(i + 1) % 6], i })).filter(({ p, q }) => p[1] + q[1] > 0).sort((m, n) => m.p[1] + m.q[1] - n.p[1] - n.q[1]).map(({ p, q, i }) => {
        const mx = (p[0] + q[0]) / w, l = 0.62 - mx * 0.75 + 0.22 * Math.sin(a * 2 + i), yp = -h * 0.8 + p[1] * w * 0.12, yq = -h * 0.8 + q[1] * w * 0.12;
        return (
          <g key={i}>
            <path d={poly([...side(p[0], p[1] * w * 0.1, yp), ...side(q[0], yq, q[1] * w * 0.1)])} fill={col(l)} stroke="#6E98B2" strokeWidth={4} />
            <path d={poly([[p[0], yp], [px, -h], [q[0], yq]])} fill={col(l + 0.22)} stroke="#6E98B2" strokeWidth={4} />
            {[0.25, 0.5, 0.78].map((u, k) => <path key={k} d={poly([...side(mix(p[0], q[0], u), -h * (0.06 + 0.1 * k), -h * (0.55 + 0.08 * k))], false)} fill="none" stroke="#FFFFFF" strokeWidth={Math.max(1, Math.abs(q[0] - p[0]) * 0.03)} opacity={0.8} />)}
          </g>
        );
      })}
    </g>
  );
};

const HoldShot: React.FC<{ f: number }> = ({ f }) => {
  const pressAt = T.soft - 3, press = ramp(f, pressAt - 8, pressAt, in2) * (1 - 0.35 * ramp(f, pressAt + 8, pressAt + 18)), wob = f > pressAt ? Math.exp(-(f - pressAt) / 11) * Math.sin((f - pressAt) * 0.95) : 0;
  const fx = mix(1150, 640, ramp(f, 42, pressAt, out3)) + 10 * press - 14 * wob;
  const inn = springAt(f, -8, 16, 90), a = 0.4 + f * 0.052 * (1 - 0.8 * ramp(f, 46, pressAt));
  return (
    <>
      <Workshop f={f} />
      <Pic>
        {/* back of the hand: fingers behind the crystal */}
        <g transform={`translate(${-20 * wob} ${(1 - inn) * 400 + 6 * Math.sin(f / 13)})`}>
          <path d="M 330 1960 L 350 1520 Q 260 1450 268 1330 Q 280 1250 350 1240 L 740 1240 Q 830 1260 824 1360 Q 818 1460 730 1530 L 760 1960 z" fill="#D9966F" />
          {[[400, 1150, -8], [500, 1116, -2], [600, 1130, 4], [694, 1180, 12]].map(([x, y, r], i) => <g key={i} transform={`rotate(${r} ${x} 1300)`}><rect x={x - 46} y={y} width={92} height={300} rx={46} fill="#CF8B64" /></g>)}
          <g transform={`skewX(${wob * 9}) scale(${1 + 0.05 * wob} ${1 - 0.05 * wob})`} style={{ transformOrigin: "540px 1330px" }}><Turning x={540} y={1330} w={330} h={920} a={a} press={press + 0.4 * wob} /></g>
          <path d="M 330 1960 L 350 1540 Q 300 1420 420 1370 Q 560 1330 690 1376 Q 800 1420 734 1540 L 760 1960 z" fill="#E8AC86" />
          <g transform="rotate(-58 380 1440)"><rect x={330} y={1180} width={112} height={330} rx={56} fill="#EDB690" /><path d="M 346 1246 q 0 -56 40 -56 q 40 0 40 56 q -40 26 -80 0 z" fill="#FBE3DA" stroke="#C98A74" strokeWidth={4} /></g>
          <path d="M 440 1480 q 110 -50 220 0 M 460 1560 q 90 -34 180 0" fill="none" stroke="#C07C58" strokeWidth={8} strokeLinecap="round" opacity={0.6} />
          <path d="M 316 1960 L 330 1660 Q 540 1610 750 1660 L 776 1960 z" fill="#2F6FB5" /><path d="M 328 1700 Q 540 1650 752 1700 l 2 -46 Q 540 1600 326 1654 z" fill="#FFFFFF" opacity={0.85} />
        </g>
        {f > 40 ? <Finger x={fx} y={860} s={0.82} rot={-4} sleeve="#E0762E" /> : null}
        {Array.from({ length: 34 }, (_, i) => { const t0 = pressAt - 1 + (i % 12) * 0.8, d = f - t0; if (d < 0 || d > 40) return null; const q = (n: number) => random(`d${i}${n}`), vx = (q(0) - 0.35) * 13, vy = -7 - q(1) * 9; return <rect key={i} x={625 + vx * d} y={850 + vy * d + 0.75 * d * d} width={8 + q(2) * 16} height={7 + q(3) * 12} rx={3} fill={i % 3 ? "#FFFFFF" : "#A9C9DB"} transform={`rotate(${d * 13 * (q(0) - 0.5)} ${625 + vx * d} ${850 + vy * d + 0.75 * d * d})`} />; })}
        <Spark x={455} y={560} r={48 * Math.max(0, Math.sin(f / 9))} /><Spark x={610} y={1010} r={34 * Math.max(0, Math.sin(f / 9 + 2))} />
      </Pic>
      <Chip x={860} y={440} text="?" at={T.weird - 2} out={T.soft - 20} size={190} bg="#FFC53A" ink="#5A2F00" rot={8} />
      <Chip x={250} y={860} text="SOFT!" at={T.soft} size={104} bg="#1E5E93" rot={-9} />
    </>
  );
};

const LADDER: [string, string, string, number][] = [["1", "TALC", "#C9D6C4", 1], ["2", "SELENITE", "#FFFFFF", 2], ["2.5", "FINGERNAIL", "#F3BFA5", 2.5], ["5.5", "GLASS", "#A6DDF0", 5.5]];
const CardShot: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Bg c="linear-gradient(160deg, #BFE1F4, #7FB9DC)" />
    <Pic><Tones />
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M ${-300 + i * 200} -10 l 90 0 l -500 1950 l -90 0 z`} fill="#FFFFFF" opacity={0.09} />)}
      <rect x={82} y={116} width={940} height={1470} rx={40} fill="#0F3A5A" opacity={0.25} /><rect x={70} y={96} width={940} height={1470} rx={40} fill="#FFFFFF" />
      <rect x={104} y={130} width={872} height={590} rx={26} fill="#2C6E9C" /><circle cx={540} cy={440} r={270} fill="#8FD0F0" opacity={0.45} />
      <ellipse cx={540} cy={668} rx={300} ry={28} fill="#0A2A44" opacity={0.5} />
      <Beam x={420} y={672} w={110} len={330} rot={-24} tone="white" seed="k1" /><Beam x={660} y={672} w={104} len={360} rot={22} tone="white" seed="k2" /><Beam x={540} y={676} w={170} len={500} rot={-3} tone="white" seed="k3" shine={ramp(f, T.sel - 2, T.sel + 18, lin)} />
      <Spark x={500} y={230} r={50 * Math.abs(Math.sin(f / 10))} /><Spark x={740} y={380} r={34 * Math.abs(Math.sin(f / 10 + 1))} />
      {LADDER.map(([, , col, v], i) => { const s = springAt(f, 106 + i * 9, 15, 170), y = 965 + i * 142; return s > 0 ? <g key={i}><rect x={250} y={y - 52} width={690} height={104} rx={24} fill={i === 1 ? "#FFE28A" : "#EAF2F7"} /><rect x={250} y={y - 52} width={690 * (v / 5.5) * Math.min(1, s)} height={104} rx={24} fill={i === 1 ? "#FFC53A" : col} stroke="#0F3A5A" strokeOpacity={0.18} strokeWidth={4} /></g> : null; })}
    </Pic>
    <Chip x={540} y={724} text="SELENITE" at={T.sel - 2} out={T.same - 8} size={112} bg="#0F3A5A" />
    <Chip x={540} y={850} text="a kind of gypsum" at={T.gyp - 8} out={T.same - 4} size={52} bg="#FFFFFF" ink="#0F3A5A" />
    {LADDER.map(([n, name], i) => <React.Fragment key={i}><Chip x={166} y={965 + i * 142} text={n} at={106 + i * 9} out={T.same - 8} size={56} bg="#0F3A5A" /><Chip x={560} y={965 + i * 142} text={name} at={107 + i * 9} out={T.same - 8} size={52} bg="#FFFFFF" ink="#0F3A5A" /></React.Fragment>)}
  </>
);

const WallShot: React.FC<{ f: number }> = ({ f }) => {
  const o = ramp(f, T.min - 6, T.dry - 4, out3), push = 1 + 0.06 * ramp(f, T.same, T.you, lin);
  const board = (dx: number, dy: number, w: number, fill: string, edge: string) => <path d={poly([[330 + dx, 420 + dy], [330 + dx + w, 380 + dy], [330 + dx + w, 1240 + dy], [330 + dx, 1330 + dy]])} fill={fill} stroke={edge} strokeWidth={5} strokeLinejoin="round" />;
  return (
    <>
      <Bg c="linear-gradient(#8FC7D9, #A9D8E3)" />
      <Pic><Tones />
        <g transform={`translate(540 860) scale(${push}) translate(-540 -860)`}>
          {Array.from({ length: 10 }, (_, i) => <rect key={i} x={i * 120 - 40} y={-40} width={56} height={1420} fill="#FFFFFF" opacity={0.13} />)}
          <rect x={-50} y={1380} width={1200} height={46} fill="#F7FAFB" /><rect x={-50} y={1426} width={1200} height={600} fill="#B77B4A" />{[1490, 1580, 1700].map((y) => <path key={y} d={`M -50 ${y} H 1150`} stroke="#8E5A32" strokeWidth={5} />)}
          <g transform="translate(-52 330) scale(1.05)"><rect x={90} y={150} width={210} height={260} rx={8} fill="#7A4A28" /><rect x={112} y={172} width={166} height={216} fill="#FBE3B4" /><path d="M 112 340 l 50 -70 l 40 44 l 34 -50 l 42 76 v 48 h -166 z" fill="#5E9B58" /><circle cx={236} cy={216} r={18} fill="#F08A3A" /></g>
          <g><path d="M 150 1380 V 900" stroke="#4A5566" strokeWidth={14} /><path d="M 70 900 L 110 760 H 190 L 230 900 z" fill="#FFD67A" /><ellipse cx={150} cy={1384} rx={62} ry={14} fill="#4A5566" /></g>
          {/* the opening: studs and insulation */}
          <rect x={330} y={330} width={640} height={1010} fill="#5B3A22" opacity={Math.min(1, o * 4)} />
          {o > 0 ? <g><rect x={330} y={330} width={640} height={1010} fill="#E9A8B0" />{Array.from({ length: 24 }, (_, i) => <path key={i} d={`M 340 ${350 + i * 42} q 80 -26 160 0 t 160 0 t 160 0 t 150 0`} fill="none" stroke="#D07F8C" strokeWidth={10} opacity={0.7} />)}{[330, 610, 894].map((x) => <g key={x}><rect x={x} y={330} width={76} height={1010} fill="#D9A766" /><rect x={x + 52} y={330} width={24} height={1010} fill="#B07F42" /></g>)}<rect x={330} y={330} width={640} height={52} fill="#C08F50" /></g> : null}
          {/* the board swings out toward us and shows its layers */}
          <g transform={`translate(${mix(0, -40, o)} ${mix(0, 40, o)})`}>
            {o < 0.02 ? <rect x={330} y={330} width={640} height={1010} fill="#9BD0DE" stroke="#7FB4C4" strokeWidth={3 * ramp(f, T.same, T.same + 6)} /> : (
              <g>
                {board(0 + 210 * o, 30, mix(640, 420, o), "#C9BFAE", "#8F8573")}
                {board(105 * o, 10, mix(640, 420, o), "#FFFFFF", "#B9C7D0")}
                {Array.from({ length: 70 }, (_, i) => { const q = (n: number) => random(`gy${i}${n}`), w = mix(640, 420, o), u = q(0); return <circle key={i} cx={340 + 105 * o + u * (w - 20)} cy={450 - u * 40 + q(1) * 820} r={3 + q(2) * 6} fill={i % 2 ? "#CFDDE6" : "#E6EEF3"} />; })}
                {board(-60 * o, -12, mix(640, 300, o), "#9BD0DE", "#6FA3B4")}
              </g>
            )}
          </g>
          {o > 0.6 ? <g><Beam x={820} y={1290} w={110} len={330} rot={7} tone="white" seed="w1" /><Spark x={800} y={990} r={46 * Math.abs(Math.sin(f / 8))} /></g> : null}
        </g>
      </Pic>
      <Chip x={600} y={215} text="DRYWALL" at={T.dry - 3} size={104} bg="#16455C" />
      <Chip x={715} y={640} text="GYPSUM" at={T.min + 10} size={80} bg="#FFC53A" ink="#4A2A00" />
    </>
  );
};

const ScratchShot: React.FC<{ f: number }> = ({ f }) => {
  const t = ramp(f, T.scr - 3, T.nail + 8, lin), P = (u: number): Pt => [230 + 430 * u + 26 * Math.sin(u * 9), 560 + 560 * u], [tx, ty] = P(t), came = ramp(f, T.you + 2, T.scr - 4, out3);
  const np = Math.max(2, Math.round(t * 40) + 1), pts = Array.from({ length: np }, (_, i) => P((i / (np - 1)) * t));
  return (
    <>
      <Bg c="linear-gradient(135deg, #DDF1FB, #8EC3E0)" />
      <Pic><Tones />
        <g transform={`translate(540 860) scale(${1.02 + 0.05 * ramp(f, T.you, 319, lin)}) translate(-540 -860)`}><Beam x={210} y={2500} w={1080} len={2560} rot={9} tone="white" seed="big7" shine={ramp(f, T.you, T.you + 26, lin)} />
        {t > 0 ? <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={poly(pts, false)} stroke="#FFFFFF" strokeWidth={50} opacity={0.9} /><path d={poly(pts, false)} stroke="#6F9DB8" strokeWidth={30} /><path d={poly(pts.map(([x, y]) => [x + 6, y - 4] as Pt), false)} stroke="#3F6E8A" strokeWidth={12} /></g> : null}
        {Array.from({ length: 60 }, (_, i) => { const u = i / 60, born = mix(T.scr - 3, T.nail + 8, u), d = f - born; if (d < 0) return null; const q = (n: number) => random(`cr${i}${n}`), [x, y] = P(u), k = Math.min(d, 60); return <path key={i} d={`M ${x + (q(0) - 0.6) * 11 * k} ${y - 8 * q(1) * k + 0.62 * k * k} l ${10 + 18 * q(2)} ${-6} l 8 14 l ${-20 - 10 * q(2)} 8 z`} fill={i % 3 ? "#FFFFFF" : "#BBD6E5"} stroke="#8DB3C8" strokeWidth={2} />; })}</g>
        <Finger x={mix(1250, tx, came) + 4} y={mix(420, ty, came)} s={1.12} rot={-14 + 3 * Math.sin(f / 2) * (t > 0 && t < 1 ? 1 : 0)} />
      </Pic>
    </>
  );
};

export const Soft: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#BFE1F4" }}>
      <Shot a={0} b={T.made + 8} >{() => <HoldShot f={f} />}</Shot>
      <Shot a={T.made - 2} b={T.same + 12} enter="up">{() => <CardShot f={f} />}</Shot>
      <Shot a={T.same} b={T.you + 8} enter="left">{() => <WallShot f={f} />}</Shot>
      <Shot a={T.you - 3} b={319} enter="iris" ox={820} oy={1100}>{() => <ScratchShot f={f} />}</Shot>
    </AbsoluteFill>
  );
};
