import React from "react";
import { AbsoluteFill, interpolateColors, useCurrentFrame } from "remotion";
import { Panel, PanelText } from "../../../templates/remotion/Callouts";
import { sans } from "../../../templates/remotion/fonts";
import { Svg } from "../../../templates/remotion/Hud";
import { hit, mix, ramp, rnd } from "../../../templates/remotion/math";
import { cue } from "../cues";
import { Plate } from "../Plate";

const fmt = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");

export const Heat: React.FC<{ d: number }> = () => {
  const f = useCurrentFrame();
  const tHot = cue("heat", "hot");
  const t66 = cue("heat", "sixty-six");
  const t151 = cue("heat", "fifty-one");
  const c = mix(25, 66, ramp(f, tHot - 10, t66 + 6));
  const h = (c - 20) / 50;
  const flip = f >= t151 - 14;
  return (
    <AbsoluteFill>
      <Plate name="tunnel" fallback="radial-gradient(circle at 50% 40%,#FFB347,#C2350B 55%,#3A0D05)" />
      <Panel at={tHot - 26} left={65} top={230} width={430} height={92} out={t66 + 60}>
        <PanelText top={24} size={36} track="0.12em" color="#FFCB85">THERMAL VIEW</PanelText>
      </Panel>
      <Panel at={tHot - 12} left={170} top={1180} width={740} height={320} accent="#FF7A3D">
        <PanelText top={28} left={220} size={36} track="0.1em" color="#FFB38A">ROCK TEMPERATURE</PanelText>
        <PanelText top={88} left={214} size={150}>{flip ? "151 °F" : `${Math.round(c)} °C`}</PanelText>
      </Panel>
      {f >= tHot - 10 && (
        <Svg opacity={ramp(f, tHot - 10, tHot - 4)}>
          <rect x={250} y={1212} width={56} height={196} rx={28} fill="#FFFFFF" />
          <circle cx={278} cy={1432} r={48} fill="#FFFFFF" />
          <circle cx={278} cy={1432} r={34} fill="#FF4A1C" />
          <rect x={264} y={1420 - 190 * h} width={28} height={196 * h} rx={14} fill="#FF4A1C" />
          {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={312} x2={i % 2 ? 326 : 334} y1={1236 + i * 38} y2={1236 + i * 38} stroke="#FFFFFF" strokeWidth={4} />)}
        </Svg>
      )}
    </AbsoluteFill>
  );
};

export const Ice: React.FC<{ d: number }> = () => {
  const f = useCurrentFrame();
  const tSix = cue("ice", "six");
  const tTh = cue("ice", "thousand");
  const tPump = cue("ice", "pumped");
  const tTun = cue("ice", "tunnels");
  const n = ramp(f, tSix - 8, tTh, (t) => t);
  const sw = ramp(f, tPump - 8, tPump + 2);
  const flow = ramp(f, tPump, tPump + 26, (t) => t);
  const LV = [900, 1130, 1360];
  const cool = (i: number) => ramp(f, tPump + 14 + i * 6, tPump + 26 + i * 6);
  return (
    <AbsoluteFill>
      <Plate name="tunnel" offset={214} fallback="linear-gradient(#DDF6FF,#5DB9DD)" />
      <Panel at={tSix - 12} left={115} top={1010} width={850} height={490} accent="#7FE3FF" out={tPump - 8}>
        <PanelText top={26} size={36} track="0.1em" color="#BDEFFF">ICE SLUSH PUMPED IN</PanelText>
        <PanelText top={84} size={110}>{fmt(6000 * n)} tonnes</PanelText>
        <PanelText top={420} size={32} color="#D8F5FF">1 block = 100 tonnes</PanelText>
      </Panel>
      {f >= tSix - 8 && sw < 0.3 && (
        <Svg>
          {Array.from({ length: 60 }, (_, i) => {
            const on = n * 60 > i;
            const x = 165 + (i % 15) * 51;
            const y = 1258 + Math.floor(i / 15) * 40;
            return on ? <g key={i}><rect x={x} y={y} width={42} height={32} rx={6} fill="#8FE4FF" /><path d={`M ${x + 6} ${y + 22} L ${x + 18} ${y + 7} H ${x + 30} L ${x + 16} ${y + 24} Z`} fill="#FFFFFF" opacity={0.8} /></g> : null;
          })}
        </Svg>
      )}
      {sw > 0 && (
        <AbsoluteFill style={{ opacity: sw, background: "linear-gradient(#EAF8FF 0 560px,#B9A78F 560px,#8F7B64 1500px,#6D5B49)" }}>
          <Svg>
            {Array.from({ length: 70 }, (_, i) => <circle key={i} cx={540 + rnd(`rx${i}`) * 540} cy={1240 + rnd(`ry${i}`) * 660} r={6 + 6 * Math.abs(rnd(`rr${i}`))} fill="#5C4B3B" opacity={0.35} />)}
            <line x1={0} x2={1080} y1={560} y2={560} stroke="#3B2F25" strokeWidth={8} />
            {/* ice plant */}
            <path d="M 110 556 V 380 H 200 L 200 330 L 290 380 L 290 330 L 380 380 V 556 Z" fill="#2F86AE" stroke="#123F57" strokeWidth={6} strokeLinejoin="round" />
            <path d="M 245 420 V 520 M 202 445 L 288 495 M 288 445 L 202 495" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" />
            {/* tunnels */}
            {LV.map((y, i) => (
              <g key={y}>
                <rect x={330} y={y} width={685} height={130} rx={40} fill={interpolateColors(cool(i), [0, 1], ["#F0642A", "#8FDCF5"])} stroke="#3B2F25" strokeWidth={6} />
                {[0, 1, 2].map((j) => <g key={j} transform={`translate(${840 + j * 56} ${y + 122})`} fill="#1D2A33"><rect x={-11} y={-62} width={22} height={62} rx={9} /><circle cy={-74} r={12} /><path d="M -16 -78 A 16 16 0 0 1 16 -78 Z" fill="#FFC21A" /></g>)}
              </g>
            ))}
            {/* pipe */}
            <path d="M 245 556 V 1425 M 245 965 H 760 M 245 1195 H 760 M 245 1425 H 760" fill="none" stroke="#123F57" strokeWidth={48} strokeLinejoin="round" />
            <path d="M 245 540 V 1425" fill="none" stroke="#BDF1FF" strokeWidth={32} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - flow} />
            {LV.map((y, i) => <path key={y} d={`M 245 ${y + 65} H 760`} fill="none" stroke="#BDF1FF" strokeWidth={32} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ramp(f, tPump + 10 + i * 6, tPump + 24 + i * 6)} />)}
            {Array.from({ length: 26 }, (_, i) => {
              const y = 560 + ((i * 97 + f * 22) % 860);
              return y < 540 + 885 * flow ? <rect key={i} x={234 + rnd(`ix${i}`) * 6} y={y} width={17} height={17} rx={3} fill="#FFFFFF" transform={`rotate(${i * 31 + f * 6} 245 ${y})`} /> : null;
            })}
          </Svg>
          <div style={{ position: "absolute", left: 420, top: 300, fontFamily: sans, fontWeight: 600, fontSize: 52, color: "#123F57" }}>ICE PLANT</div>
          <div style={{ position: "absolute", left: 420, top: 372, fontFamily: sans, fontWeight: 600, fontSize: 36, color: "#123F57" }}>on the surface</div>
          <Panel at={tTun - 14} left={400} top={640} width={615} height={180} accent="#7FE3FF">
            <PanelText top={24} size={36} track="0.08em" color="#BDEFFF">TUNNEL AIR</PanelText>
            <PanelText top={76} size={72}>below 30 °C</PanelText>
          </Panel>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

export const Stroke: React.FC<{ d: number }> = () => {
  const f = useCurrentFrame();
  const tHeat = cue("stroke", "heat");
  const tSt = cue("stroke", "stroke");
  const tStop = cue("stroke", "stop");
  const t = ramp(f, 4, tSt + 2, (q) => q);
  const lamp = f < tStop ? 1 : 0;
  const slump = ramp(f, tStop - 2, tStop + 14);
  const Y = mix(1250, 420, t);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 42% 45%,${interpolateColors(t, [0, 1], ["#D98B4A", "#FF6A2B"])},#7A2A12 75%,#4A170A)` }}>
      <Svg>
        <defs>
          <linearGradient id="body" x1="0" y1="0" x2="0" y2="1920" gradientUnits="userSpaceOnUse">
            <stop offset={Y / 1920 - 0.03} stopColor="#2B3A46" />
            <stop offset={Y / 1920 + 0.03} stopColor="#FFD23F" />
            <stop offset={0.7} stopColor="#FF3B1F" />
          </linearGradient>
        </defs>
        {Array.from({ length: 9 }, (_, i) => {
          const x = 90 + i * 112;
          return <path key={i} d={Array.from({ length: 30 }, (_, j) => `${j ? "L" : "M"} ${x + Math.sin(j * 0.5 + f * 0.22 + i) * 16} ${1500 - j * 42}`).join(" ")} fill="none" stroke="#FFD9A0" strokeWidth={7} strokeOpacity={0.12 + 0.18 * t} strokeLinecap="round" />;
        })}
        <path d="M 330 480 L -40 780 L -40 330 Z" fill="#FFF3C4" opacity={0.5 * lamp} />
        <g transform={`rotate(${slump * -11} 360 1440) translate(0 ${slump * 24})`}>
          <g fill="url(#body)" stroke="#240C05" strokeWidth={7} strokeLinejoin="round">
            <path d="M 262 700 Q 360 640 458 700 Q 500 720 508 800 L 530 1010 Q 532 1046 504 1048 Q 480 1048 474 1016 L 446 850 L 444 1060 L 454 1420 Q 454 1446 426 1446 H 392 Q 374 1446 372 1420 L 360 1120 L 348 1420 Q 346 1446 328 1446 H 294 Q 266 1446 266 1420 L 276 1060 L 274 850 L 246 1016 Q 240 1048 216 1048 Q 188 1046 190 1010 L 212 800 Q 220 720 262 700 Z" />
            <circle cx={360} cy={560} r={84} />
          </g>
          <path d="M 262 540 A 98 98 0 0 1 458 540 L 474 552 H 246 Z" fill="#FFC21A" stroke="#240C05" strokeWidth={7} strokeLinejoin="round" />
          <circle cx={336} cy={490} r={24} fill={lamp ? "#FFFFFF" : "#4A4038"} stroke="#240C05" strokeWidth={6} />
        </g>
        <circle cx={360} cy={820} r={110 + 260 * (1 - hit(f, tSt, 12))} fill="none" stroke="#FFFFFF" strokeWidth={8} opacity={hit(f, tSt, 12) * 0.8} />
      </Svg>
      <Panel at={3} left={565} top={480} width={450} height={320} accent="#FF7A4D">
        <PanelText top={30} size={32} track="0.06em" color="#FFC2A8">BODY TEMPERATURE</PanelText>
        <PanelText top={96} size={136}>{Math.round(mix(37, 40, t))} °C</PanelText>
        <PanelText top={258} size={30} color="#FFE1D4">normal is 37 °C</PanelText>
      </Panel>
      <Panel at={tHeat - 8} left={565} top={850} width={450} height={150} light accent="#C22A10">
        <PanelText top={44} size={52} color="#A81F08">HEAT STROKE</PanelText>
      </Panel>
      <Panel at={tStop - 8} left={565} top={1050} width={450} height={150}>
        <PanelText top={44} size={52}>WORK STOPS</PanelText>
      </Panel>
    </AbsoluteFill>
  );
};
