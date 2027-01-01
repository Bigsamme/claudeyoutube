import React from "react";
import { random, useCurrentFrame } from "remotion";
import { mix, ramp } from "../../../../templates/remotion/math";
import { SLATE } from "../../kit/palettes";
import { cues } from "../../kit/timing";
import { BlueDot, Label, Svg, W } from "../../kit/ui";
import { City, cardType, MapCard, toScreen, YOU } from "../hook/City";
import { Chip } from "./Street";

const { cue } = cues("ch5");
const N = 420;
const noise = (key: string, amp: number, y: number, squeeze = 1) => new Array(N + 1).fill(0).map((_, i) => {
  const x = -20 + (i / N) * (W + 40);
  const e = squeeze < 1 ? Math.exp(-(((x - 960) / (W * (0.02 + squeeze))) ** 2)) : 1;
  return `${(960 + (x - 960) * squeeze).toFixed(1)},${(y + (random(`${key}${i}`) * 2 - 1) * amp * e * (0.55 + 0.45 * Math.sin(i * 0.21 + 1))).toFixed(1)}`;
}).join(" ");

/** The signal under the noise, then the noise turned up until nothing is left. */
export const Drown: React.FC = () => {
  const f = useCurrentFrame();
  const drown = cue("drown out");
  const jam = cue("A small jammer");
  const loud = ramp(f, drown - 10, drown + 18);
  const sq = 1 - ramp(f, jam - 6, jam + 14);
  const step = Math.floor(f / 2);
  const chips = new Array(97).fill(0).map((_, i) => {
    const v = 520 + (random(`chip${i + Math.floor(f / 6)}`) < 0.5 ? -22 : 22);
    const x = i * 20 - (f % 6) * (20 / 6);
    return `${i ? "L" : "M"}${x} ${v}h20`;
  }).join("");
  return (
    <>
      <Svg>
        <line x1={0} x2={W} y1={520} y2={520} stroke={SLATE.line} strokeWidth={2} />
        <polyline points={noise(`n${step}`, 250, 520)} fill="none" stroke="#7F94AA" strokeWidth={4} opacity={1 - loud} />
        <path d={chips} fill="none" stroke={SLATE.blue} strokeWidth={7} strokeLinejoin="round" opacity={ramp(f, 1240, 1256) * (1 - loud * 0.75)} />
        {loud > 0 ? [0, 1].map((k) => <polyline key={k} points={noise(`j${k}${step}`, 430 * loud, 520, sq)} fill="none" stroke={k ? "#D9574A" : SLATE.red} strokeWidth={5} opacity={0.85} />) : null}
      </Svg>
      <Label x={110} y={170} at={cue("because the signals") - 2} out={drown - 10} size={44} color={SLATE.blue}>GPS signal</Label>
      <Label x={W - 110} align="right" y={820} at={cue("so faint") - 2} out={drown - 10} size={44} color={SLATE.muted}>background noise</Label>
    </>
  );
};

const USERS = new Array(46).fill(0).map((_, i) => [random(`ux${i}`) * 1800 + 60, random(`uy${i}`) * 960 + 60]).filter(([x, y]) => Math.hypot(x - 960, y - 540) > 105 && !(x > 1330 && y > 850));
/** Seen from above at 0.09 px per metre: the ring is a true 4 km. */
export const Jammer: React.FC = () => {
  const f = useCurrentFrame();
  const on = cue("wipe out") - 2;
  const cam = { x: YOU[0], y: YOU[1], scale: 0.1 * mix(1.12, 1, ramp(f, 1366, 1480)), rot: 0 };
  const km = 4000 * ramp(f, on, cue("kilometers around") + 14);
  const R = km * cam.scale;
  const [x, y] = toScreen(cam, YOU[0], YOU[1]);
  const s = cam.scale / 0.1;
  return (
    <>
      <Svg>
        <City cam={cam} cars={false} />
        <circle cx={x} cy={y} r={R} fill="#D43B2C" opacity={0.2} />
        <circle cx={x} cy={y} r={R} fill="none" stroke={SLATE.red} strokeWidth={6} />
        {f > on ? [0, 1, 2].map((i) => {
          const t = ((f - on + i * 14) % 42) / 42;
          return <circle key={i} cx={x} cy={y} r={R * t} fill="none" stroke={SLATE.red} strokeWidth={5} opacity={0.7 * (1 - t)} />;
        }) : null}
        {USERS.map(([ux, uy], i) => {
          const [a, b] = [960 + (ux - 960) * s, 540 + (uy - 540) * s];
          const dead = Math.hypot(a - x, b - y) < R;
          return (
            <g key={i}>
              <circle cx={a} cy={b} r={17} fill="#fff" stroke={dead ? "#6E7A86" : "none"} strokeWidth={3} />
              <circle cx={a} cy={b} r={dead ? 11 : 13 + Math.sin(f / 8 + i)} fill={dead ? "#A9B4BF" : "#1673FF"} />
              {dead ? <path d={`M${a - 14} ${b + 14}l28 -28`} stroke={SLATE.red} strokeWidth={5} strokeLinecap="round" /> : null}
            </g>
          );
        })}
        <g transform={`translate(${x} ${y})`}>
          <circle r={62} fill="#FBFDFF" stroke={SLATE.red} strokeWidth={6} />
          <path d="M-14 -4V-36M0 -4V-42M14 -4V-36" stroke="#22303E" strokeWidth={6} strokeLinecap="round" />
          <rect x={-24} y={-8} width={48} height={42} rx={7} fill="#22303E" />
          <circle cx={0} cy={13} r={6} fill={f % 16 < 8 ? "#FF6A58" : "#8F3A30"} />
        </g>
        {km > 3900 ? <path d={`M${x + 68} ${y}H${x + R - 6}`} stroke={SLATE.red} strokeWidth={5} strokeDasharray="4 12" strokeLinecap="round" /> : null}
      </Svg>
      <Chip x={x - 82} y={y + 82} at={cue("jammer") - 2}>jammer</Chip>
      <Chip x={x + 170} y={y - 84} at={cue("around") + 2}>4 km</Chip>
    </>
  );
};

/** Three travellers on one coast, each with another way to know where it is. */
export const Backups: React.FC = () => {
  const f = useCurrentFrame();
  const [pl, sh, ph] = [cue("planes,") - 3, cue("ships,") - 3, cue("phones", 1) - 3];
  const t = f - 1470;
  const plane: [number, number] = [430 + t * 1.1, 300 - t * 0.12];
  const ship: [number, number] = [560 + t * 0.35, 800 + 4 * Math.sin(f / 16)];
  const mast: [number, number] = [1180, 640];
  const wave = (x: number, y: number, a0: number, a1: number, at: number, col: string, max = 330) => f < at ? null : [0, 1, 2, 3].map((i) => {
    const u = ((f - at + i * 13) % 52) / 52;
    const r = 26 + u * max;
    if (f - at < 52 && u * 52 > f - at) return null;
    const p = (a: number) => `${x + Math.cos(a) * r} ${y + Math.sin(a) * r}`;
    return <path key={i} d={`M${p(a0)}A${r} ${r} 0 0 1 ${p(a1)}`} fill="none" stroke={col} strokeWidth={7} strokeLinecap="round" opacity={0.95 * (1 - u) * ramp(f, at, at + 6)} />;
  });
  const sea = (y: number, k: number) => `M-20 ${y}${new Array(25).fill(0).map((_, i) => `q20 ${8 * Math.sin(f / 18 + i + k)} 40 0t40 0`).join("")}V1080H-20Z`;
  return (
    <>
      <Svg style={{ background: "linear-gradient(#A9D0EE, #DDEBF5 56%, #F4EFE2 68%)" }}>
        {[[1130, 170, 90], [300, 480, 60], [1640, 110, 60]].map(([x, y, r], i) => <g key={i} fill="#fff" opacity={0.8} transform={`translate(${x - t * (0.5 + i * 0.2)} ${y})`}><ellipse rx={r * 2} ry={r * 0.36} /><ellipse cx={-r * 0.4} cy={-r * 0.3} rx={r * 0.8} ry={r * 0.45} /><ellipse cx={r * 0.6} cy={-r * 0.2} rx={r * 0.6} ry={r * 0.35} /></g>)}
        <path d={sea(735, 0)} fill="#6FB0D8" />
        {/* coast and mast */}
        <path d="M1020 790C1060 730 1100 700 1180 690S1400 640 1560 610S1800 560 1920 560V1080H1010Z" fill="#A9C59C" />
        <path d="M1010 1080C1000 960 990 860 1020 790C1060 735 1110 705 1180 692C1140 760 1130 900 1150 1080Z" fill="#D8C6A0" />
        <g stroke="#3E5266" strokeWidth={6} strokeLinecap="round" fill="none"><path d={`M${mast[0] - 26} 700L${mast[0]} ${mast[1] - 130}L${mast[0] + 26} 700M${mast[0] - 19} 655H${mast[0] + 19}M${mast[0] - 13} 610H${mast[0] + 13}M${mast[0] - 7} 565H${mast[0] + 7}`} /></g>
        <circle cx={mast[0]} cy={mast[1] - 132} r={11} fill={SLATE.amber} />
        {wave(mast[0], mast[1] - 132, 2.35, 3.0, sh, SLATE.amber, 480)}
        {/* ship */}
        <g transform={`translate(${ship[0]} ${ship[1]})`}>
          <path d={["#D2493A", "#2F6FB5", "#E0A436", "#4E8A6B", "#D2493A", "#2F6FB5"].map(() => "").join("")} />
          {new Array(12).fill(0).map((_, i) => <rect key={i} x={-100 + (i % 6) * 44} y={-34 - Math.floor(i / 6) * 32} width={41} height={30} fill={["#D2493A", "#2F6FB5", "#E0A436", "#4E8A6B"][(i * 7 + Math.floor(i / 6)) % 4]} />)}
          <rect x={-186} y={-98} width={70} height={96} fill="#F6FAFD" /><path d="M-178 -86h54v14h-54z" fill="#3E5266" /><rect x={-166} y={-126} width={26} height={30} fill="#D2493A" />
          <path d="M-215 -4H222L186 66H-196Z" fill="#26394E" /><path d="M-205 32H204L186 66H-196Z" fill="#B53C30" />
        </g>
        <path d={sea(838, 2)} fill="#4F97C6" opacity={0.92} clipPath="url(#seaClip)" />
        <clipPath id="seaClip"><path d="M0 700H1012C998 860 996 980 1012 1080H0Z" /></clipPath>
        {/* plane */}
        <g transform={`translate(${plane[0]} ${plane[1]}) rotate(-6) scale(1.15)`}>
          <path d="M-200 -14L-236 -100H-198L-132 -26Z" fill="#0B5FD0" /><path d="M96 0L26 -52H4L36 0Z" fill="#B9C8D6" />
          <path d="M-212 -8C-205 -22 -180 -27 -150 -28H120C168 -28 204 -12 216 5C204 19 160 27 120 28H-110C-160 24 -200 8 -212 -8Z" fill="#F8FBFD" stroke="#8FA3B6" strokeWidth={3} />
          <path d={new Array(13).fill(0).map((_, i) => `M${-126 + i * 20} -12h9v11h-9z`).join("")} fill="#3E5266" /><path d="M168 -15L196 -3H168Z" fill="#3E5266" />
          <path d="M-196 -6L-244 14H-212L-146 0Z" fill="#B9C8D6" /><path d="M50 10L-74 86H-38L100 12Z" fill="#D5DFE8" stroke="#8FA3B6" strokeWidth={3} />
          <rect x={-10} y={44} width={62} height={25} rx={12} fill="#0B5FD0" />
        </g>
        {/* its gyroscope */}
        {f >= pl ? (
          <g transform={`translate(${plane[0] + 390} ${plane[1] - 20}) scale(${ramp(f, pl, pl + 14)})`}>
            <circle r={84} fill="#FBFDFF" stroke={SLATE.blue} strokeWidth={6} />
            {[0, 60, 120].map((a) => <ellipse key={a} rx={62} ry={Math.max(3, Math.abs(62 * Math.sin(f / 15 + a)))} fill="none" stroke={a ? SLATE.blue : SLATE.amber} strokeWidth={6} transform={`rotate(${a + f})`} />)}
            <circle r={13} fill={SLATE.ink} />
          </g>
        ) : null}
        {/* wi-fi and cell around the phone */}
        {[1430, 1850].map((x, i) => <React.Fragment key={x}>{wave(x, i ? 330 : 470, i ? 2.2 : -0.9, i ? 3.3 : 0.6, ph + i * 6, SLATE.green, 170)}</React.Fragment>)}
        <g opacity={ramp(f, ph, ph + 10)}>
          <circle cx={1430} cy={470} r={18} fill={SLATE.green} /><path d="M1430 470V640" stroke="#3E5266" strokeWidth={8} />
          <path d="M1826 566L1850 330L1874 566M1834 490H1866M1840 420H1860" fill="none" stroke="#3E5266" strokeWidth={6} /><circle cx={1850} cy={328} r={13} fill={SLATE.green} />
        </g>
        {/* the phone, planted on the headland */}
        <g transform="translate(1640 610) rotate(5)">
          <rect x={-130} y={-270} width={260} height={540} rx={40} fill="#26313D" /><rect x={-118} y={-258} width={236} height={516} rx={30} fill="#EEF4F8" />
          <svg x={-118} y={-258} width={236} height={516}><City w={236} h={516} cam={{ x: YOU[0], y: YOU[1], scale: 2.6, cx: 118, cy: 258 }} /></svg>
          <circle r={62} fill="#2F86FF" opacity={0.18} /><circle r={25} fill="#fff" /><circle r={18} fill="#1673FF" />
          <rect x={-32} y={-246} width={64} height={17} rx={9} fill="#26313D" />
        </g>
      </Svg>
      <Chip x={plane[0] + 235} y={plane[1] + 84} at={pl + 4}>inertial sensors</Chip>
      <Chip x={800} y={905} at={sh + 4}>radio beacons</Chip>
      <Chip x={1470} y={930} at={ph + 4}>Wi-Fi and cell towers</Chip>
    </>
  );
};

/** Five metres, drawn to scale on the street from the opening. */
export const FiveMetres: React.FC = () => {
  const f = useCurrentFrame();
  const [lands, five] = [cue("lands"), cue("five meters")];
  const z = Math.exp(mix(Math.log(4), Math.log(22), ramp(f, 1600, 1752)));
  const cam = { x: YOU[0], y: YOU[1], scale: z * (1 + 0.04 * ramp(f, 1752, 1830, (t) => t)) };
  const r = 5 * cam.scale;
  const draw = ramp(f, lands + 8, five);
  const g = (i: number) => {
    const m = i === 4 ? 6.3 : 0.8 + 3.7 * random(`fm${i}`) ** 0.7;
    const a = i * 2.4 + random(`fa${i}`);
    return [960 + Math.cos(a) * m * cam.scale, 540 + Math.sin(a) * m * cam.scale];
  };
  return (
    <>
      <Svg>
        <City cam={cam} />
        <circle cx={960} cy={540} r={r * draw} fill="#2F86FF" opacity={0.2} />
        <circle cx={960} cy={540} r={r * draw} fill="none" stroke={SLATE.blue} strokeWidth={6} />
        {new Array(11).fill(0).map((_, i) => {
          const at = 1690 + i * 8;
          const [a, b] = g(i);
          const s = ramp(f, at, at + 8);
          return <g key={i} opacity={s * 0.9}><circle cx={a} cy={b} r={17 + 22 * (1 - s)} fill="#fff" /><circle cx={a} cy={b} r={12 + 16 * (1 - s)} fill="#6FA8FF" /></g>;
        })}
        <path d={`M960 540L${960 + r * draw} 540`} stroke={SLATE.ink} strokeWidth={6} opacity={ramp(f, five - 12, five)} />
      </Svg>
      <BlueDot x={960} y={540} r={32} at={1600} pulse={[lands, five + 6]} />
      <MapCard x={960 + r + 30} y={466} w={270} h={148} at={five - 4}><div style={{ ...cardType.big, fontSize: 112, textAlign: "center", paddingTop: 18 }}>5 m</div></MapCard>
    </>
  );
};
