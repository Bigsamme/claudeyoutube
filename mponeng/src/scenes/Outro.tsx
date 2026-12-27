import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { Brackets, Panel, PanelText } from "../../../templates/remotion/Callouts";
import { Svg } from "../../../templates/remotion/Hud";
import { hit, mix, ramp, springAt, TAU } from "../../../templates/remotion/math";
import { cue } from "../cues";
import { Plate } from "../Plate";

const GREEN = "#7CF29A";
const LEAF = "#2E9E4F";
const [SX, SY] = [540, 460];

const SunDisc: React.FC<{ f: number; r?: number }> = ({ f, r = 130 }) => (
  <g transform={`translate(${SX} ${SY})`}>
    <circle r={r * 1.9} fill="#FFE680" opacity={0.35} />
    <g transform={`rotate(${f * 0.6})`}>{Array.from({ length: 12 }, (_, i) => <path key={i} transform={`rotate(${i * 30})`} d={`M -16 ${-r - 18} L 0 ${-r - 66} L 16 ${-r - 18} Z`} fill="#FFB800" />)}</g>
    <circle r={r} fill="#FFC928" stroke="#F09A00" strokeWidth={7} />
  </g>
);

// Four living things, each drawn round its own ground point (0, 0).
const Sunflower = () => (<g><path d="M 0 0 C -10 -80 8 -150 0 -230" stroke={LEAF} strokeWidth={16} fill="none" strokeLinecap="round" /><path d="M 0 -80 C 50 -130 92 -120 100 -96 C 70 -64 30 -60 0 -80 Z M 0 -130 C -50 -176 -90 -168 -98 -144 C -70 -112 -30 -110 0 -130 Z" fill={LEAF} />{Array.from({ length: 14 }, (_, i) => <ellipse key={i} cx={0} cy={-62} rx={17} ry={36} fill="#FFC21A" stroke="#D98C00" strokeWidth={3} transform={`translate(0 -250) rotate(${(i * 360) / 14})`} />)}<circle cy={-250} r={42} fill="#6B3F1D" /></g>);
const Tree = () => (<g><path d="M -22 0 C -10 -60 -16 -120 -10 -170 H 12 C 14 -110 14 -50 26 0 Z" fill="#7A4B27" /><g fill="#2F8F46"><circle cx={-66} cy={-200} r={70} /><circle cx={66} cy={-200} r={74} /><circle cx={0} cy={-270} r={88} /></g><g fill="#58B865"><circle cx={-50} cy={-236} r={36} /><circle cx={30} cy={-300} r={42} /></g></g>);
const Cow = () => (<g stroke="#2B2017" strokeWidth={6} strokeLinejoin="round"><path d="M -104 -150 H 70 Q 92 -150 92 -120 V -70 H 82 L 78 0 H 50 L 46 -58 H -60 L -64 0 H -92 L -98 -66 Q -122 -90 -104 -150 Z" fill="#FFFFFF" /><path d="M -70 -148 Q -40 -100 -10 -148 Z M 20 -90 Q 56 -124 84 -96 L 82 -72 H 34 Z" fill="#2B2017" /><path d="M 78 -168 L 104 -190 L 140 -186 L 158 -140 Q 160 -112 130 -112 Q 100 -112 84 -132 Z" fill="#FFFFFF" /><ellipse cx={144} cy={-126} rx={17} ry={13} fill="#F2A7A0" /><circle cx={118} cy={-160} r={5} fill="#2B2017" /><path d="M -108 -140 Q -136 -110 -126 -60" fill="none" /></g>);
const Kid = () => (<g stroke="#2B2017" strokeWidth={5} strokeLinejoin="round"><path d="M -30 -110 L -34 0 H -6 L 0 -70 L 6 0 H 34 L 30 -110 Z" fill="#2F6FB5" /><path d="M -36 -196 Q 0 -212 36 -196 L 76 -262 L 96 -250 L 50 -150 L 38 -104 H -38 L -50 -150 L -96 -250 L -76 -262 Z" fill="#E8503A" /><circle cy={-240} r={36} fill="#B87849" /><path d="M -38 -242 Q -40 -286 0 -284 Q 40 -286 38 -242 Q 14 -262 -38 -242 Z" fill="#2B1A10" /></g>);
const LIVING = [
  { C: Sunflower, x: 175, y: 1290, s: 1.05, top: 990 },
  { C: Tree, x: 420, y: 1210, s: 1.1, top: 820 },
  { C: Cow, x: 670, y: 1330, s: 0.95, top: 1150 },
  { C: Kid, x: 905, y: 1290, s: 1.1, top: 980 },
];

export const Sun: React.FC<{ d: number }> = () => {
  const f = useCurrentFrame();
  const at = [cue("sun", "almost") - 2, cue("sun", "everything") + 4, cue("sun", "ever"), cue("sun", "alive") - 4];
  const tDep = cue("sun", "depends");
  const tSun = cue("sun", "sun");
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#4FB4EE,#BCE6FA 1080px,#E6F6EC 1140px)" }}>
      <Svg>
        {[[150, 330, 1], [900, 300, 1.25], [860, 700, 0.8]].map(([x, y, s], i) => <g key={i} transform={`translate(${x + f * 0.35} ${y}) scale(${s})`} fill="#FFFFFF" opacity={0.92}><circle r={44} /><circle cx={52} cy={10} r={36} /><circle cx={-50} cy={12} r={32} /><rect x={-80} y={8} width={166} height={38} rx={19} /></g>)}
        <g transform={`translate(${SX} ${SY}) scale(${1 + 0.18 * hit(f, tSun - 2, 14)}) translate(${-SX} ${-SY})`}><SunDisc f={f} /></g>
        <path d="M 0 1130 Q 280 1050 560 1120 T 1080 1090 V 1920 H 0 Z" fill="#8FD06A" />
        <path d="M 0 1240 Q 320 1170 620 1250 T 1080 1220 V 1920 H 0 Z" fill="#6DBB52" />
        {Array.from({ length: 80 }, (_, i) => { const x = random(`gx${i}`) * 1080; const y = 1300 + random(`gy${i}`) * 600; return <path key={i} d={`M ${x} ${y} q 4 -22 ${Math.sin(f * 0.1 + i) * 6 + 8} -34`} stroke="#4C9A3A" strokeWidth={5} fill="none" strokeLinecap="round" />; })}
        {LIVING.map((q, i) => { const t = ramp(f, tDep - 6 + i * 4, tDep + 8 + i * 4); const dx = q.x - SX; const dy = q.top - SY; const n = Math.hypot(dx, dy); return t > 0 && <path key={i} d={`M ${SX + (dx / n) * 210} ${SY + (dy / n) * 210} L ${q.x} ${q.top - 16}`} stroke="#FFB800" strokeWidth={14} strokeLinecap="round" strokeDasharray="4 30" strokeDashoffset={-f * 4} opacity={t} />; })}
        {LIVING.map(({ C, x, y, s }, i) => { const p = springAt(f, at[i], 12, 170); return <g key={i} transform={`translate(${x} ${y}) scale(${s * p})`}>{f >= at[i] && <C />}</g>; })}
      </Svg>
      <Panel at={tDep - 8} light left={190} top={1390} width={700} height={130} accent="#E08A00">
        <PanelText top={34} size={52}>All run on sunlight</PanelText>
      </Panel>
    </AbsoluteFill>
  );
};

const NODES = Array.from({ length: 22 }, (_, i) => {
  const a = (i / 22) * TAU + 0.3 * (random(`na${i}`) - 0.5);
  const r = i % 2 ? 330 + random(`nr${i}`) * 80 : 240 + random(`nr${i}`) * 50;
  return { x: 540 + Math.cos(a) * r, y: 700 + Math.sin(a) * r * 0.98, c: ["#FFD43B", "#FF8A5C", "#5CD0FF", "#C7A6FF"][i % 4], r: 20 + random(`nz${i}`) * 14 };
});

export const Solo: React.FC<{ d: number }> = () => {
  const f = useCurrentFrame();
  const tDoesnt = cue("solo", "doesn't");
  const tEco = cue("solo", "ecosystem");
  const tOne = cue("solo", "one");
  const tPow = cue("solo", "powered");
  const tDec = cue("solo", "decay");
  const web = ramp(f, tEco - 14, tEco) * (1 - ramp(f, tOne + 2, tOne + 10));
  const col = ramp(f, tOne - 14, tOne + 4, (t) => t * t);
  const snap = ramp(f, tDoesnt - 2, tDoesnt + 10);
  return (
    <AbsoluteFill>
      <Plate name="microbe" offset={531} fallback="radial-gradient(circle at 50% 38%,#17805A,#06291C)" />
      <Panel at={2} left={190} top={1230} width={700} height={270} accent="#FFD43B" out={tEco - 20}>
        <PanelText top={182} size={48}>No sun needed</PanelText>
      </Panel>
      {f < tEco - 16 && (
        <Svg opacity={ramp(f, 3, 9)}>
          <circle cx={350} cy={1325} r={48} fill="#FFC928" />
          {Array.from({ length: 8 }, (_, i) => <line key={i} x1={350 + Math.cos((i * TAU) / 8) * 60} y1={1325 + Math.sin((i * TAU) / 8) * 60} x2={350 + Math.cos((i * TAU) / 8) * 76} y2={1325 + Math.sin((i * TAU) / 8) * 76} stroke="#FFC928" strokeWidth={9} strokeLinecap="round" />)}
          <g stroke="#FFFFFF" strokeWidth={12} strokeLinecap="round"><path d={`M 450 1325 H ${535 - 26 * snap}`} transform={`rotate(${-snap * 24} 450 1325)`} /><path d={`M ${545 + 26 * snap} 1325 H 630`} transform={`rotate(${-snap * 24} 630 1325)`} /></g>
          <g transform="translate(728 1325) rotate(-18)"><rect x={-66} y={-24} width={132} height={48} rx={24} fill="#2BC27C" stroke="#CFFFE0" strokeWidth={5} /><path d="M -40 0 Q -20 -14 0 0 T 40 0" fill="none" stroke="#E9FFF2" strokeWidth={6} /></g>
        </Svg>
      )}
      {web > 0 && (
        <Svg opacity={web}>
          {NODES.map((n, i) => { const m = NODES[(i + 5) % NODES.length]; const q = (p: number, o: number) => mix(p, o, col); return <line key={`l${i}`} x1={q(n.x, 540)} y1={q(n.y, 700)} x2={q(m.x, 540)} y2={q(m.y, 700)} stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={4} />; })}
          {NODES.map((n, i) => <circle key={i} cx={mix(n.x, 540, col)} cy={mix(n.y, 700, col)} r={n.r * springAt(f, tEco - 16 + i * 0.5, 12, 200) * (1 - 0.6 * col)} fill={n.c} stroke="#06291C" strokeWidth={5} />)}
        </Svg>
      )}
      <Panel at={tEco - 12} left={190} top={1290} width={700} height={200} accent={GREEN} out={tPow}>
        <PanelText top={28} size={36} track="0.1em" color="#A9FFC0">WHOLE ECOSYSTEM</PanelText>
        <PanelText top={80} size={84}>{f < tOne - 6 ? "Many species" : "One species"}</PanelText>
      </Panel>
      <Brackets x={540} y={700} w={560} h={400} at={tOne + 4} out={tPow} color={GREEN} />
      <Panel at={tPow + 6} left={140} top={222} width={800} height={110} accent="#FFB020">
        <PanelText top={24} size={52} color="#FFD084">{f < tDec - 8 ? "Powered by rock" : "Powered by rock decay"}</PanelText>
      </Panel>
    </AbsoluteFill>
  );
};

export const Worlds: React.FC<{ d: number }> = () => {
  const f = useCurrentFrame();
  const tDown = cue("worlds", "down here");
  const tWhere = cue("worlds", "where");
  const tHid = cue("worlds", "hiding");
  return (
    <AbsoluteFill>
      <Plate name="worlds" fallback="radial-gradient(circle at 50% 38%,#C9683A 0 26%,#05070C 27%)" />
      <Brackets x={540} y={800} w={930} h={920} at={8} out={tWhere - 12} color="#FFB38A" />
      <Panel at={14} left={190} top={1290} width={700} height={190} accent="#FF9A6B" out={tWhere - 12}>
        <PanelText top={22} size={74}>Mars</PanelText>
        {f >= tDown - 6 && <PanelText top={118} size={40} color="#FFD3BD">rock and buried ice, not to scale</PanelText>}
      </Panel>
      <Brackets x={540} y={785} w={940} h={950} at={tWhere + 18} color="#BFE4FF" />
      <Panel at={tWhere + 10} left={240} top={1290} width={600} height={190} accent="#BFE4FF">
        <PanelText top={22} size={74}>Europa</PanelText>
        {f >= tHid - 6 && <PanelText top={118} size={40} color="#DDF1FF">an ocean under the ice</PanelText>}
      </Panel>
    </AbsoluteFill>
  );
};
