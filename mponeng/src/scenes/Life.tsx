import React, { useMemo } from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { Brackets, Panel, PanelText } from "../../../templates/remotion/Callouts";
import { sans } from "../../../templates/remotion/fonts";
import { Svg } from "../../../templates/remotion/Hud";
import { hit, mix, ramp, rnd, springAt, TAU } from "../../../templates/remotion/math";
import { cue } from "../cues";
import { Plate } from "../Plate";
import { Trefoil } from "./Descent";

const GREEN = "#7CF29A";
const Rod: React.FC<{ x: number; y: number; s: number; r: number; o?: number }> = ({ x, y, s, r, o = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} opacity={o}>
    <rect x={-34} y={-11} width={68} height={22} rx={11} fill="#1F9A62" stroke="#0B4A2E" strokeWidth={3} />
    <path d="M -20 0 Q -10 -6 0 0 T 20 0" fill="none" stroke="#CFFFE0" strokeWidth={3} />
  </g>
);

export const Life: React.FC<{ d: number }> = () => {
  const f = useCurrentFrame();
  const tLook = cue("life", "looked");
  const tFound = cue("life", "and they found");
  const tOne = cue("life", "one");
  const tJust = cue("life", "just");
  const tTiny = cue("life", "a tiny");
  const tRod = cue("life", "rod-shaped");
  const tSun = cue("life", "sunlight");
  const tNoSun = cue("life", "no");
  const tOx = cue("life", "oxygen");
  const drop = springAt(f, 8, 14, 90);
  const focus = ramp(f, tLook + 4, tLook + 36);
  const swap = ramp(f, tFound - 8, tFound + 2);
  const fill = ramp(f, tFound - 4, tOne - 2, (t) => t);
  const order = useMemo(() => Array.from({ length: 1000 }, (_, i) => random(`o${i}`)), []);
  const hero = ramp(f, tTiny - 8, tTiny);
  const R = 390;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%,#F2FBF6,#CFE9DC 70%,#B2D6C5)" }}>
      {swap < 1 && (
        <AbsoluteFill style={{ opacity: 1 - swap }}>
          <Svg>
            <defs>
              <radialGradient id="lens"><stop offset="0" stopColor="#F4FFF9" /><stop offset="0.75" stopColor="#BFEBD6" /><stop offset="1" stopColor="#6DB596" /></radialGradient>
              <clipPath id="lensc"><circle cx={540} cy={790} r={R} /></clipPath>
            </defs>
            <circle cx={540} cy={800} r={R + 42} fill="#1B2A24" />
            <circle cx={540} cy={790} r={R + 22} fill="#3E544A" />
            <circle cx={540} cy={790} r={R} fill="url(#lens)" />
            <g clipPath="url(#lensc)">
              <path transform={`translate(${mix(-420, 0, drop)} 0)`} d="M 540 520 C 770 520 850 700 830 830 C 810 1000 690 1060 540 1060 C 380 1060 270 990 252 830 C 236 680 330 520 540 520 Z" fill="#7CC7E8" fillOpacity={0.55} stroke="#FFFFFF" strokeWidth={6} />
              <g style={{ filter: `blur(${(1 - focus) * 22}px)` }} opacity={drop * (0.35 + 0.65 * focus)}>
                {Array.from({ length: 16 }, (_, i) => <Rod key={i} x={540 + rnd(`lx${i}`) * 240} y={790 + rnd(`ly${i}`) * 210} s={0.75 + 0.35 * random(`ls${i}`)} r={random(`lr${i}`) * 180 + f * 0.5 * rnd(`lw${i}`)} />)}
              </g>
            </g>
            <g transform={`rotate(${focus * 70} 540 790)`} stroke="#DDEFE6" strokeWidth={5}>
              {Array.from({ length: 60 }, (_, i) => <line key={i} x1={540} x2={540} y1={790 - R - 36} y2={790 - R - (i % 5 ? 26 : 16)} transform={`rotate(${i * 6} 540 790)`} strokeOpacity={0.8} />)}
            </g>
          </Svg>
          <Panel at={4} left={190} top={1300} width={700} height={190} light accent="#12805A">
            <PanelText top={26} size={34} track="0.1em" color="#0E6B4B">UNDER THE MICROSCOPE</PanelText>
            <PanelText top={84} size={62}>Mponeng water</PanelText>
          </Panel>
        </AbsoluteFill>
      )}
      {swap > 0 && hero < 1 && (
        <AbsoluteFill style={{ opacity: swap * (1 - hero) }}>
          <div style={{ position: "absolute", left: 65, width: 950, top: 240, textAlign: "center", fontFamily: sans, fontWeight: 600, fontSize: 40, color: "#0E3B2A" }}>All the DNA in that water</div>
          <Svg>
            {order.map((o, i) => {
              const x = 90 + (i % 25) * 36;
              const y = 320 + Math.floor(i / 25) * 20;
              const odd = i === 487;
              return <rect key={i} x={x} y={y} width={32} height={16} rx={5} fill={odd && f >= tJust - 6 ? "#E8662A" : "#1F9A62"} opacity={fill > o * 0.96 ? 1 : 0.13} />;
            })}
          </Svg>
          <Panel at={tOne - 12} left={140} top={1150} width={800} height={350} light accent="#12805A">
            <PanelText top={34} size={144} color="#0E7A52">1 species</PanelText>
            <PanelText top={222} size={44}>over 99.9% of the DNA</PanelText>
            <PanelText top={286} size={30} color="#4A5B53">1 tile = 0.1%</PanelText>
          </Panel>
        </AbsoluteFill>
      )}
      {hero > 0 && (
        <AbsoluteFill style={{ opacity: hero }}>
          <Plate name="microbe" offset={185 - (tTiny - 8)} fallback="radial-gradient(circle at 50% 40%,#1C9A66,#06291C)" />
          <Brackets x={540} y={770} w={940} h={640} at={tTiny + 2} color={GREEN} />
          {f >= tRod - 8 && (
            <Svg opacity={ramp(f, tRod - 8, tRod)}>
              <path d={`M ${540 - 420 * ramp(f, tRod - 8, tRod + 6)} 1180 H ${540 + 420 * ramp(f, tRod - 8, tRod + 6)}`} stroke="#FFFFFF" strokeWidth={6} />
              {[-420, 420].map((q) => <line key={q} x1={540 + q} x2={540 + q} y1={1160} y2={1200} stroke="#FFFFFF" strokeWidth={6} opacity={ramp(f, tRod, tRod + 6)} />)}
            </Svg>
          )}
          <Panel at={tRod - 8} left={190} top={1215} width={700} height={100} accent={GREEN} out={tNoSun - 8}>
            <PanelText top={24} size={42}>0.004 millimeters long</PanelText>
          </Panel>
          {([["Sunlight", tSun, 65, tNoSun], ["Oxygen", tOx, 555, tOx - 12]] as const).map(([name, t, x, at], i) => (
            <React.Fragment key={name}>
              <Panel at={at - 4} left={x} top={1235} width={460} height={260}>
                <PanelText top={176} size={50}>{name}</PanelText>
              </Panel>
              {f >= at && (
                <Svg opacity={ramp(f, at - 2, at + 4)}>
                  {i === 0 ? (
                    <g stroke="#FFD43B" strokeWidth={10} strokeLinecap="round"><circle cx={x + 230} cy={1330} r={34} fill="#FFD43B" />{Array.from({ length: 8 }, (_, j) => <line key={j} x1={x + 230 + Math.cos((j * TAU) / 8) * 50} y1={1330 + Math.sin((j * TAU) / 8) * 50} x2={x + 230 + Math.cos((j * TAU) / 8) * 66} y2={1330 + Math.sin((j * TAU) / 8) * 66} />)}</g>
                  ) : (
                    <g><circle cx={x + 200} cy={1330} r={48} fill="#FF5A4D" /><circle cx={x + 262} cy={1330} r={48} fill="#FF7A6B" /></g>
                  )}
                  <path d={`M ${x + 140} 1398 L ${x + 140 + 180 * ramp(f, t - 6, t + 2)} ${1398 - 136 * ramp(f, t - 6, t + 2)}`} stroke="#0A0D11" strokeWidth={26} strokeLinecap="round" opacity={f >= t - 6 ? 1 : 0} />
                  <path d={`M ${x + 140} 1398 L ${x + 140 + 180 * ramp(f, t - 6, t + 2)} ${1398 - 136 * ramp(f, t - 6, t + 2)}`} stroke="#FFFFFF" strokeWidth={14} strokeLinecap="round" opacity={f >= t - 6 ? 1 : 0} />
                </Svg>
              )}
            </React.Fragment>
          ))}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

const Atom: React.FC<{ x: number; y: number; r: number; c: string; t: string }> = ({ x, y, r, c, t }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={c} stroke="#04140E" strokeWidth={5} />
    <ellipse cx={x - r * 0.34} cy={y - r * 0.42} rx={r * 0.3} ry={r * 0.18} fill="#FFFFFF" opacity={0.55} transform={`rotate(-35 ${x - r * 0.34} ${y - r * 0.42})`} />
    <text x={x} y={y + r * 0.34} textAnchor="middle" fontFamily={sans} fontWeight={600} fontSize={r * 0.95} fill="#08140E">{t}</text>
  </g>
);

export const Eat: React.FC<{ d: number }> = () => {
  const f = useCurrentFrame();
  const tU = cue("eat", "uranium");
  const tRad = cue("eat", "radiation");
  const tThat = cue("eat", "that");
  const tSplit = cue("eat", "splits");
  const tApart = cue("eat", "apart");
  const tHyd = cue("eat", "hydrogen");
  const tAnd = cue("eat", "and the microbe");
  const tH2 = cue("eat", "that hydrogen");
  const chem = ramp(f, tThat - 8, tThat) * (1 - ramp(f, tAnd - 8, tAnd));
  const back = f >= tAnd - 8;
  const ray = ramp(f, tThat + 6, tSplit + 2, (t) => t * t);
  const br = ramp(f, tSplit + 2, tApart + 8, (t) => 1 - (1 - t) ** 3);
  const go = ramp(f, tHyd - 6, tAnd + 10, (t) => t * t);
  const [ox, oy] = [540, 800];
  const h1: [number, number] = [ox - 150 - 170 * br, oy + 120 + 60 * br - 420 * go];
  const h2: [number, number] = [ox + 150 + 170 * br, oy + 120 + 60 * br - 420 * go];
  const zap = `M -60 ${oy - 420} L 120 ${oy - 270} L 150 ${oy - 330} L 330 ${oy - 150} L 356 ${oy - 206} L ${ox - 60} ${oy - 40}`;
  return (
    <AbsoluteFill>
      <Plate name="microbe" offset={back ? 461 - (tAnd - 8) : 345} fallback="radial-gradient(circle at 40% 60%,#C98A1C,#0B4A30 55%,#04130D)" />
      {!back && (
        <>
          <Panel at={5} left={190} top={225} width={700} height={150} accent={GREEN} out={tU - 10}>
            <PanelText top={34} size={70}>What’s for lunch?</PanelText>
          </Panel>
          <Panel at={tU - 4} left={140} top={225} width={800} height={180} accent="#FFB020" out={tThat - 8}>
            <PanelText top={20} left={220} size={70}>Uranium</PanelText>
            {f >= tRad - 12 && <PanelText top={106} left={220} size={44} color="#FFD084">gives off radiation</PanelText>}
          </Panel>
          <Brackets x={282} y={1240} w={430} h={430} at={tU + 2} out={tThat - 8} color="#FFB020" />
          {f >= tU && f < tThat - 6 && (
            <Svg><circle cx={250} cy={315} r={66 + 8 * hit(f, tRad, 10)} fill="#FFB020" /><Trefoil x={250} y={315} r={50} color="#1A1206" spin={(f - tU) * 1.5} /></Svg>
          )}
        </>
      )}
      {chem > 0 && (
        <AbsoluteFill style={{ opacity: chem, background: "radial-gradient(circle at 50% 42%,#1F8F68,#0B5440 55%,#062A20)" }}>
          <Svg>
            {Array.from({ length: 26 }, (_, i) => <circle key={i} cx={random(`bx${i}`) * 1080} cy={(random(`by${i}`) * 1920 - f * (0.6 + random(`bs${i}`)) + 1920) % 1920} r={6 + random(`br${i}`) * 22} fill="none" stroke="#BFFFE4" strokeOpacity={0.22} strokeWidth={4} />)}
            <g stroke="#E8FFF5" strokeWidth={26 * (1 - br)} strokeLinecap="round" opacity={1 - br}><line x1={ox} y1={oy} x2={h1[0]} y2={h1[1]} /><line x1={ox} y1={oy} x2={h2[0]} y2={h2[1]} /></g>
            <path d={zap} fill="none" stroke="#FFB020" strokeWidth={34} strokeOpacity={0.35} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ray} strokeLinejoin="round" />
            <path d={zap} fill="none" stroke="#FFE9A8" strokeWidth={13} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ray} strokeLinejoin="round" opacity={1 - go} />
            <Atom x={ox} y={oy} r={128} c="#FF6B57" t="O" />
            <Atom x={h1[0]} y={h1[1]} r={80} c="#F4FBFF" t="H" />
            <Atom x={h2[0]} y={h2[1]} r={80} c="#F4FBFF" t="H" />
            <circle cx={ox} cy={oy} r={140 + 420 * (1 - hit(f, tSplit + 2, 10))} fill="none" stroke="#FFE9A8" strokeWidth={14} opacity={hit(f, tSplit + 2, 10)} />
          </Svg>
          <Panel at={tThat} left={290} top={1250} width={500} height={130} light out={tHyd - 14}>
            <PanelText top={28} size={62}>{f < tSplit + 4 ? "Water, H₂O" : "Split apart"}</PanelText>
          </Panel>
          <Panel at={tHyd - 10} left={165} top={1250} width={750} height={210} light accent="#12805A">
            <PanelText top={26} size={84} color="#0E7A52">Hydrogen</PanelText>
            <PanelText top={134} size={42}>set free, and ready to eat</PanelText>
          </Panel>
        </AbsoluteFill>
      )}
      {back && (
        <Panel at={tH2 - 14} left={165} top={1290} width={750} height={190} accent={GREEN}>
          <PanelText top={24} size={76}>Lunch: hydrogen</PanelText>
          <PanelText top={122} size={38} color="#A9FFC0">made by radioactive rock</PanelText>
        </Panel>
      )}
    </AbsoluteFill>
  );
};
