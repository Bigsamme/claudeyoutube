import React from "react";

export type Pose = "stand" | "fall" | "float" | "walk" | "point" | "lookdown" | "lookup";
export type Outfit = { jacket: string; pants: string; hat: string; skin: string; hair?: string };
export const EXPLORER: Outfit = { jacket: "#F26B2A", pants: "#2E3A55", hat: "#FFC53A", skin: "#E2A37C" };

/** joint angles in degrees from straight down: [upper arm, forearm] left/right, [thigh, shin] left/right, body lean, head tilt */
const P: Record<Pose, { al: number[]; ar: number[]; ll: number[]; lr: number[]; lean: number; head: number }> = {
  stand: { al: [12, 4], ar: [-12, -4], ll: [4, 0], lr: [-4, 0], lean: 0, head: 0 },
  walk: { al: [30, 45], ar: [-30, -5], ll: [-26, 4], lr: [24, 40], lean: 4, head: 0 },
  point: { al: [12, 4], ar: [-88, -90], ll: [5, 0], lr: [-6, 0], lean: 0, head: 0 },
  lookdown: { al: [16, 10], ar: [-16, -10], ll: [5, 0], lr: [-5, 0], lean: 6, head: 26 },
  lookup: { al: [12, 4], ar: [-12, -4], ll: [4, 0], lr: [-4, 0], lean: -4, head: -24 },
  fall: { al: [140, 160], ar: [-138, -165], ll: [28, -18], lr: [-34, 14], lean: 0, head: -6 },
  float: { al: [70, 95], ar: [-62, -40], ll: [22, -36], lr: [-12, -50], lean: 0, head: 6 },
};

/**
 * The film's traveller as an SVG <g>: helmet with a lamp, jacket, boots. x, y: point on the ground between the feet; h: height in px.
 * t: any running number (frame) for a little life in the limbs. rot: whole-body degrees about the waist. flip: face left. outfit: colours; hat "" = bare head (uses hair).
 */
export const Person: React.FC<{ x: number; y: number; h: number; pose?: Pose; t?: number; rot?: number; flip?: boolean; outfit?: Outfit; lamp?: boolean }> = ({ x, y, h, pose = "stand", t = 0, rot = 0, flip, outfit = EXPLORER, lamp = true }) => {
  const p = P[pose], live = pose === "fall" || pose === "float" ? 9 : pose === "walk" ? 0 : 1.5;
  const w = Math.sin(t / 7) * live, sw = pose === "walk" ? Math.sin(t / 5) : 1;
  const dark = "#171B26";
  const limb = (sx: number, sy: number, a: number[], len: [number, number], width: number, color: string, end: React.ReactNode, k = 0) => (
    <g transform={`translate(${sx} ${sy}) rotate(${(a[0] + k) * sw})`}>
      <line x1={0} y1={0} x2={0} y2={len[0]} stroke={color} strokeWidth={width} strokeLinecap="round" />
      <g transform={`translate(0 ${len[0]}) rotate(${(a[1] - a[0]) * (pose === "walk" ? 0.6 : 1)})`}>
        <line x1={0} y1={0} x2={0} y2={len[1]} stroke={color} strokeWidth={width * 0.88} strokeLinecap="round" />
        <g transform={`translate(0 ${len[1]})`}>{end}</g>
      </g>
    </g>
  );
  const hand = <circle cx={0} cy={4} r={6.2} fill={outfit.skin} />;
  const boot = <path d="M -7 -4 h 13 q 11 3 11 11 h -24 z" fill={dark} />;
  return (
    <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * (h / 200)} ${h / 200}) rotate(${rot} 0 -95)`}>
      {limb(7, -88, p.lr, [40, 38], 17, outfit.pants, boot, -w)}
      {limb(-7, -88, p.ll, [40, 38], 17, outfit.pants, boot, w)}
      <g transform={`rotate(${p.lean} 0 -88)`}>
        {limb(17, -139, p.ar, [27, 26], 13, outfit.jacket, hand, -w)}
        <path d="M -19 -146 q 19 -9 38 0 l 1 60 q -20 7 -40 0 z" fill={outfit.jacket} />
        <path d="M -19.5 -108 h 39.5 v 7 h -39.5 z" fill="#FFF3C8" opacity={0.9} />
        <path d="M 6 -148 l 13 2 l 1 60 q -7 3 -14 3 z" fill="#000" opacity={0.13} />
        {limb(-17, -139, p.al, [27, 26], 13, outfit.jacket, hand, w)}
        <g transform={`translate(0 -150) rotate(${p.head})`}>
          <rect x={-5} y={-8} width={10} height={14} fill={outfit.skin} />
          <ellipse cx={0} cy={-23} rx={16.5} ry={18.5} fill={outfit.skin} />
          <circle cx={6} cy={-23} r={1.9} fill={dark} /><circle cx={13} cy={-23} r={1.7} fill={dark} />
          <path d="M 5 -13 q 5 3 8 0" fill="none" stroke={dark} strokeWidth={1.7} strokeLinecap="round" />
          {outfit.hat ? <><path d="M -19 -27 a 19.5 19.5 0 0 1 39 0 z" fill={outfit.hat} /><rect x={-20} y={-30} width={44} height={5} rx={2.5} fill={outfit.hat} /><rect x={-20} y={-27} width={44} height={2} fill="#000" opacity={0.15} /></> : <path d="M -18 -22 q -2 -24 19 -23 q 19 1 16 17 q -10 -8 -22 -6 q -7 3 -7 14 z" fill={outfit.hair ?? "#3A2418"} />}
          {outfit.hat && lamp ? <><circle cx={16} cy={-36} r={5.5} fill="#FFFDE8" stroke={dark} strokeWidth={2} /><circle cx={16} cy={-36} r={13} fill="#FFF7C2" opacity={0.3} /></> : null}
        </g>
      </g>
    </g>
  );
};
