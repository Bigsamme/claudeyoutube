import React, { useId } from "react";

// The Trieste as she was on 23 January 1960, drawn from the Navy's photograph (entry "ship" of the real pictures; not shown in the film). Units: metres. 0,0 = middle of the steel ball, y down, bow to the LEFT.
// SHIP: where everything is. Use these numbers for every cutaway, so that all scenes (and the Blender model, blender/triestelib.py) show the same ship.
export const SHIP = {
  ball: { x: 0, y: 0, R: 1.08, wall: 0.127 },
  hull: { left: -9.7, right: 8.2, top: -5.4, bottom: -1.65 },
  tower: { x0: 1.0, x1: 2.65, top: -7.5 },
  shaft: { x0: 1.45, x1: 2.25, top: -7.3, foot: -0.05 }, // the entrance tunnel: from the tower straight down through the gasoline, then left through `neck` into the ball
  neck: { x0: 0.98, x1: 1.45, y0: -0.62, y1: 0.02 },
  hatch: { x: 1.03, y: -0.3, r: 0.32 }, // between neck and ball
  backWindow: { x: 2.25, y0: -0.78, y1: -0.16 }, // the curved acrylic window at the foot of the shaft, looking aft. THIS is the one that cracked
  frontWindow: { x: -0.93, y: 0.5, dir: [-0.88, 0.47] }, // the small cone-shaped viewing window, looking forward and down
  hoppers: [-3.8, 3.75], hopper: { w: 1.75, top: -1.65, throat: -0.72, end: -0.3 }, // iron pellets
  airTanks: [[-9.7, -7.6], [6.4, 8.2]], // at both ends of the hull: air at the surface, flooded for the dive
} as const;

export const HULL = "M-9.5 -5.4H7.95Q8.2 -5.4 8.2 -5.1V-2.55L5.6 -1.72Q5.4 -1.65 5.2 -1.65H-5.6L-9.55 -2.75Q-9.7 -2.8 -9.7 -3V-5.2Q-9.7 -5.4 -9.5 -5.4Z";
const STRIPES = [-8.1, -7.0, -5.8, -4.6, -3.05, 1.05, 2.9, 4.25, 5.3, 6.25, 7.1];

/**
 * The whole ship from the side, in metres: use it inside a Layer of a Rig, or in <g transform="translate(x y) scale(pixels per metre)">.
 * lamp: 0..1 light in the window and the beam under the bow. shade: 0..1 how dark the water makes her (0 daylight, 1 only a rim of light left). hull: 0..1 opacity of the painted hull (a cutaway draws its own inside behind it). name: her name on the tower.
 */
export const Ship: React.FC<{ lamp?: number; shade?: number; hull?: number; name?: boolean; beam?: boolean }> = ({ lamp = 0, shade = 0, hull = 1, name = true, beam = true }) => {
  const id = useId().replace(/\W/g, ""), S = SHIP, u = (k: string) => `url(#${id}${k})`;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}h`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.3" stopColor="#EEF1F2" /><stop offset="0.72" stopColor="#B4C0C8" /><stop offset="1" stopColor="#7A8995" /></linearGradient>
        <radialGradient id={`${id}b`} cx="0.36" cy="0.28" r="0.85"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.4" stopColor="#D8DFE3" /><stop offset="1" stopColor="#5F6E7B" /></radialGradient>
        <linearGradient id={`${id}l`} gradientUnits="userSpaceOnUse" x1="-1" y1="0.5" x2="-9.5" y2="5.4"><stop offset="0" stopColor="#FFE9B0" stopOpacity={0.75} /><stop offset="1" stopColor="#FFE9B0" stopOpacity={0} /></linearGradient>
        <radialGradient id={`${id}g`}><stop offset="0" stopColor="#FFE3A0" stopOpacity={0.9} /><stop offset="1" stopColor="#FFC860" stopOpacity={0} /></radialGradient>
        <clipPath id={`${id}c`}><path d={HULL} /></clipPath>
      </defs>
      {beam && lamp > 0 ? <path d="M-1.02 0.42L-11 3.4L-8.6 8.2L-0.86 0.68Z" fill={u("l")} opacity={lamp} /> : null}
      <g opacity={hull}>
        {/* rudder, hoppers, deck gear */}
        <path d="M5.5 -1.75L8.3 -2.75H8.9V-0.95H5.95Z" fill="#C9D2D8" stroke="#5B6975" strokeWidth={0.06} />
        {S.hoppers.map((x) => <g key={x} transform={`translate(${x} 0)`}><path d={`M${-S.hopper.w / 2} ${S.hopper.top - 0.05}H${S.hopper.w / 2}L0.16 ${S.hopper.throat}V${S.hopper.end}H-0.16V${S.hopper.throat}Z`} fill={u("h")} stroke="#5B6975" strokeWidth={0.05} /><rect x={-0.25} y={S.hopper.throat - 0.02} width={0.5} height={0.24} rx={0.05} fill="#A9713A" /></g>)}
        <g fill="none" stroke="#C7D0D6" strokeWidth={0.07}><path d="M-9.2 -5.4V-5.95H-8.4V-5.4M-4.9 -5.4V-5.85H-3.8V-5.4M3.4 -5.4V-5.85H4.7V-5.4M7.1 -5.4V-5.95H7.8V-5.4M-1.6 -5.4V-6.15Q-1.6 -6.4 -1.35 -6.4" /></g>
        <path d="M-6 -5.4V-6.2H-5.75V-5.4ZM-6.15 -6.9L-5.95 -6.15L-6.15 -5.7L-6.3 -6.2Z" fill="#D9E0E4" /><rect x={-1.1} y={-5.75} width={1} height={0.35} rx={0.05} fill="#C7D0D6" />
        <path d={HULL} fill={u("h")} stroke="#51606C" strokeWidth={0.08} strokeLinejoin="round" />
        <g clipPath={u("c")}><g fill="#1D242B">{STRIPES.map((x, i) => <path key={i} d={`M${x} -5.5Q${x + 0.16} -3.5 ${x - 0.1} -1.6H${x + 0.24}Q${x + 0.52} -3.5 ${x + 0.34} -5.5Z`} />)}<path d="M-1.1 -5.5Q0.35 -4.6 0 -3.2Q-0.2 -2.2 -1.35 -1.6H-0.95Q0.2 -2.2 0.4 -3.3Q0.7 -4.7 -0.7 -5.5Z" /></g><path d="M-9.8 -5.5H8.4V-4.95H-9.8Z" fill="#FFFFFF" opacity={0.35} /><path d="M-8.55 -5.5Q-8.3 -3.7 -9.6 -2.6H-10V-5.5Z" fill="#8D9BA6" opacity={0.45} /><path d="M7.5 -5.5Q7.2 -3.6 8.3 -2.5V-5.5Z" fill="#6D7C88" opacity={0.5} /></g>
        <rect x={S.tower.x0} y={S.tower.top} width={S.tower.x1 - S.tower.x0} height={-5.4 - S.tower.top} rx={0.08} fill={u("h")} stroke="#51606C" strokeWidth={0.07} /><path d="M2.3 -7.5V-7.75H3.3V-7.3M1 -7.4H0.85V-5.4" fill="none" stroke="#C7D0D6" strokeWidth={0.09} />
        {name ? <g transform="translate(1.83 -6.72)"><text textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={800} fontSize={0.36} fill="#1D242B" data-qa="art">TRIESTE</text><text y={0.42} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={700} fontSize={0.2} fill="#1D242B" data-qa="art">U S NAVY</text></g> : null}
        {/* neck, foot of the entrance shaft with its window */}
        <path d="M0.8 -0.66L1.4 -0.66L1.4 -1.7H2.3V-0.1L2.05 0.06L0.85 0.06Z" fill={u("h")} stroke="#51606C" strokeWidth={0.06} strokeLinejoin="round" /><path d={`M${S.backWindow.x} ${S.backWindow.y0}Q${S.backWindow.x + 0.16} ${(S.backWindow.y0 + S.backWindow.y1) / 2} ${S.backWindow.x} ${S.backWindow.y1}Z`} fill="#A9E3F2" stroke="#3B4A55" strokeWidth={0.05} />
        {/* the ball */}
        <path d="M-0.55 -1.7H0.55V-0.8H-0.55Z" fill="#97A5AF" /><circle r={S.ball.R} fill={u("b")} stroke="#51606C" strokeWidth={0.06} /><path d="M0 -1.08Q0.95 0 0 1.08M0 -1.08Q-0.95 0 0 1.08" fill="none" stroke="#7C8A95" strokeWidth={0.05} />
        <g transform="translate(-0.93 0.5) rotate(-28)"><rect x={-0.24} y={-0.3} width={0.34} height={0.6} rx={0.06} fill="#8896A1" stroke="#46535E" strokeWidth={0.05} /><rect x={-0.27} y={-0.18} width={0.08} height={0.36} rx={0.04} fill={lamp > 0 ? "#FFE3A0" : "#A9E3F2"} /></g>
        {shade > 0 ? <g fill="#04101C" opacity={0.86 * shade}><path d={HULL} /><circle r={1.12} /><path d="M1 -7.5H2.65V-5.4H1ZM0.8 -0.7L1.4 -0.7V-1.7H2.35V0.08H0.85ZM5.5 -1.75L8.3 -2.75H8.9V-0.95H5.95ZM-4.7 -1.7H-2.9L-3.6 -0.7V-0.28H-4V-0.7ZM2.85 -1.7H4.65L3.95 -0.7V-0.28H3.55V-0.7Z" /></g> : null}
        {shade > 0.3 ? <path d="M-9.6 -5.4H8.1" stroke="#BFE4F2" strokeWidth={0.07} opacity={shade * 0.7} /> : null}
      </g>
      {lamp > 0 ? <circle cx={-1.12} cy={0.6} r={0.95} fill={u("g")} opacity={lamp} /> : null}
    </g>
  );
};
