import React from "react";
import { useVideoConfig } from "remotion";
import { Burj, Eiffel } from "./Landmarks";
import { clamp01, springAt } from "./math";
import { Layer, useCam } from "./Rig";
import type { World } from "./storyboard";

type Thing = { /** real height in metres */ h: number; /** real width in metres */ w: number; name: string; /** drawn with the foot at 0,0 pointing up, H = height in px */ draw: (H: number) => React.ReactNode };
const D = "#263039", M = "#71828F", L = "#C9D5DC", P = (H: number, d: string, fill: string, k = 100) => <path d={d} transform={`scale(${H / k})`} fill={fill} />; // paths are drawn 100 high
const windows = (H: number, x: number, w: number, y0: number, y1: number, nx: number, ny: number, fill = L) => <g fill={fill} opacity={0.75}>{Array.from({ length: nx * ny }, (_, i) => <rect key={i} x={((x + ((i % nx) + 0.2) * (w / nx)) * H) / 100} y={(-(y1 - (Math.floor(i / nx) + 0.2) * ((y1 - y0) / ny)) * H) / 100} width={((w / nx) * 0.6 * H) / 100} height={(((y1 - y0) / ny) * 0.55 * H) / 100} />)}</g>;
/** Things everybody knows, at true size. Heights are the usual published ones. */
export const THINGS: Record<string, Thing> = {
  person: { h: 1.75, w: 0.6, name: "A PERSON", draw: (H) => <>{P(H, "M-9 -84Q0 -88 9 -84L15 -50L10 -49L9 -62L8 -42L9 0H1L0 -38L-1 0H-9L-8 -42L-9 -62L-10 -49L-15 -50Z", "#E8862E")}<circle cy={-H * 0.925} r={H * 0.07} fill="#D9A981" />{P(H, "M-9 -43H9L9 0H1L0 -36L-1 0H-9Z", D)}</> },
  car: { h: 1.5, w: 4.5, name: "A CAR", draw: (H) => <>{P(H, "M-148 -18Q-150 -58 -112 -62L-72 -98Q0 -106 42 -98L88 -62Q148 -58 150 -18Z", "#C0392B")}{P(H, "M-92 -62L-62 -90H-14V-62ZM-6 -62V-90H36L72 -62Z", "#CFE3EE")}{[-86, 88].map((x) => <circle key={x} cx={(x * H) / 100} cy={-H * 0.2} r={H * 0.2} fill={D} />)}</> },
  bus: { h: 3.2, w: 12, name: "A BUS", draw: (H) => <>{P(H, "M-187 -14V-92Q-186 -100 -176 -100H176Q187 -100 187 -90V-14Z", "#E3A21A")}{windows(H, -178, 330, 50, 88, 8, 1, "#CFE3EE")}{[-120, 110].map((x) => <circle key={x} cx={(x * H) / 100} cy={-H * 0.15} r={H * 0.15} fill={D} />)}</> },
  house: { h: 9, w: 11, name: "A HOUSE", draw: (H) => <>{P(H, "M-55 0V-58H55V0Z", "#D8C9AE")}{P(H, "M-66 -56L0 -100L66 -56Z", "#8A4B3A")}{windows(H, -46, 92, 26, 50, 3, 1, "#7FA6BC")}{P(H, "M-9 0V-24H9V0Z", D)}</> },
  whale: { h: 4.5, w: 30, name: "A BLUE WHALE", draw: (H) => <>{P(H, "M-330 -40Q-320 -96 -180 -100Q60 -104 210 -62L268 -58Q300 -92 334 -96Q318 -66 292 -50Q316 -34 330 -10Q292 -18 262 -40Q100 -8 -90 0Q-300 6 -330 -40Z", "#4F7389")}{P(H, "M-328 -34Q-240 -30 -120 -22Q-20 -14 90 -20Q0 -2 -90 0Q-300 6 -328 -34Z", "#A9C1CE")}</> },
  airliner: { h: 19.4, w: 73, name: "A JUMBO JET", draw: (H) => <>{P(H, "M-188 -34Q-184 -58 -140 -62H118L160 -100H184L176 -52Q170 -34 120 -28H-150Q-184 -26 -188 -34Z", "#E9EEF1")}{P(H, "M-60 -34L40 -26L96 -14H60L-20 -24Z", M)}{P(H, "M-172 -50H150V-46H-172Z", "#2F6EA5")}{[-40, 6].map((x) => P(H, `M${x} -22h26v10h-26z`, D))}{[-120, 0, 14].map((x) => P(H, `M${x} -26v26h5v-26z`, D))}</> },
  liberty: { h: 93, w: 40, name: "STATUE OF LIBERTY", draw: (H) => <>{P(H, "M-21 0V-10H-17L-14 -44H14L17 -10H21V0Z", "#B9A88B")}{P(H, "M-9 -44Q-12 -62 -7 -74L-4 -82H4L8 -73Q11 -60 9 -44Z", "#7FB3A0")}{P(H, "M4 -78L11 -92L14 -91L8 -73Z", "#7FB3A0")}<path d="M10 -92L12.5 -100L15 -92Z" transform={`scale(${H / 100})`} fill="#FFC21A" /><circle cy={-H * 0.845} r={H * 0.032} fill="#9CCBBB" />{P(H, "M-5 -87L-8 -91L-3 -89L0 -94L3 -89L8 -91L5 -87Z", "#7FB3A0")}</> },
  field: { h: 1, w: 109.7, name: "A FOOTBALL FIELD", draw: (H) => <>{P(H, "M-5485 0H5485V-160H-5485Z", "#4E8B3A")}{Array.from({ length: 11 }, (_, i) => P(H, `M${-4572 + i * 914.4} 0h60v-160h-60z`, "#FFFFFF"))}</> },
  eiffel: { h: 330, w: 125, name: "EIFFEL TOWER", draw: (H) => <Eiffel H={H} /> },
  empire: { h: 443, w: 130, name: "EMPIRE STATE", draw: (H) => <>{P(H, "M-14 0V-20H-11V-62H-8V-72H-5V-84H-2.5L-0.6 -100H0.6L2.5 -84H5V-72H8V-62H11V-20H14V0Z", "#A3A9A8")}{P(H, "M0 0V-100H0.6L2.5 -84H5V-72H8V-62H11V-20H14V0Z", "#7E8685")}{windows(H, -10, 20, 4, 60, 7, 16, "#E9E2C8")}</> },
  burj: { h: 828, w: 215, name: "BURJ KHALIFA", draw: (H) => <Burj H={H} /> },
  ship: { h: 60, w: 400, name: "A CONTAINER SHIP", draw: (H) => <>{P(H, "M-330 -30H334L306 0H-316Z", "#23405A")}{Array.from({ length: 60 }, (_, i) => <rect key={i} x={((-280 + (i % 15) * 36) * H) / 100} y={(-(42 + Math.floor(i / 15) * 12) * H) / 100} width={(34 * H) / 100} height={(11 * H) / 100} fill={["#B5472F", "#2F7E86", "#D9A02B", "#5B6B77"][(i * 7) % 4]} />)}{P(H, "M-322 -30V-100H-292V-30Z", "#E8ECEE")}</> },
};

/** What stands in the row: a key of THINGS, or an own thing (the subject of the film) with h, w and draw. */
export type Entry = string | (Thing & { key: string });
const get = (e: Entry): Thing & { key: string } => { if (typeof e !== "string") return e; const t = THINGS[e]; if (!t) throw new Error(`no ${e} in THINGS, only ${Object.keys(THINGS).join(", ")}`); return { ...t, key: e }; };
/** Lays the row out, smallest first in the order given, and makes a Rig's world of it: an anchor for every thing (it fills most of the width or 45% of the height), and with_NAME = that thing and everything before it. Units are metres. */
export const lineup = (list: Entry[], W = 1080, H = 1920) => {
  let x = 0; const row = list.map((e, i) => { const t = get(e), gap = i ? Math.max(t.w, get(list[i - 1]).w) * 0.28 + t.h * 0.05 : 0; x += (i ? t.w / 2 + gap : 0); const at = x; x += t.w / 2; return { ...t, x: at }; }), world: World = {};
  row.forEach((t, i) => { const left = row[0].x - row[0].w / 2, right = t.x + t.w / 2, tall = Math.max(...row.slice(0, i + 1).map((q) => q.h)); world[t.key] = { x: t.x, y: 0, z: Math.min((W * 0.74) / t.w, (H * 0.45) / t.h), at: [0.5, 0.66] }; world[`with_${t.key}`] = { x: (left + right) / 2, y: 0, z: Math.min((W * 0.86) / (right - left), (H * 0.48) / tall), at: [0.5, 0.68] }; });
  return { row, world };
};
/**
 * A row of known things at true size on one ground, with one camera that pulls back from the smallest to the biggest: "this big, no, THIS big". Use it inside a Rig with lineup(...).world.
 * at: scene frame each thing rises out of the ground, by key (left out: it stands there from the start). Names come from the beat's label. children: ground and sky of your scene, drawn first.
 */
export const Lineup: React.FC<{ row: ReturnType<typeof lineup>["row"]; at?: Record<string, number>; f: number; ground?: string; shadow?: string }> = ({ row, at = {}, f, ground = "#6E6A58", shadow = "rgba(20,18,12,0.35)" }) => {
  const cam = useCam(), { width: W, height: H } = useVideoConfig(), g = cam.at([0, 0]);
  return (
    <>
      <Layer><rect x={cam.view.x - (W * 2) / cam.view.z} y={0} width={(4 * W) / cam.view.z} height={(3 * H) / cam.view.z} fill={ground} /></Layer>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, overflow: "hidden" }}>
        <rect x={0} y={g.y} width={W} height={5} fill="#FFFFFF" opacity={0.25} />
        {[...row].reverse().map((t) => { const p = cam.at([t.x, 0]), h = t.h * p.s, k = at[t.key] === undefined ? 1 : springAt(f, at[t.key], 18, 90), half = (t.w * p.s) / 2; if (k <= 0 || h < 1.5 || p.x + half < -20 || p.x - half > W + 20) return null; return <g key={t.key} transform={`translate(${p.x.toFixed(2)} ${p.y.toFixed(2)})`}><ellipse cx={half * 0.35} rx={half * 1.15} ry={Math.max(2, half * 0.05)} fill={shadow} opacity={k} /><g transform={`scale(1 ${clamp01(k) < 1 ? k.toFixed(4) : 1})`}>{t.draw(h)}</g></g>; })}
      </svg>
    </>
  );
};
