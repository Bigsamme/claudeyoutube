import React from "react";
import { clamp01, Full, mix, P2, poly, ramp, springAt } from "./common";

const AFRICA: P2[] = [[-5.9, 35.8], [-2, 35.1], [1.2, 36.5], [5, 36.8], [9.8, 37.3], [11.1, 37], [10.2, 34.3], [11.1, 33.2], [15.2, 32.3], [15.7, 31.4], [19, 30.3], [20.1, 31], [20, 32.2], [21.6, 32.9], [25, 31.6], [29, 30.9], [31, 31.6], [32.3, 31.2], [32.6, 29.9], [33.6, 27.8], [35.5, 24], [37.2, 21], [37.4, 18.9], [38.6, 18], [39.7, 15.1], [41.2, 14.6], [43.1, 12.7], [43.3, 11.5], [44.5, 10.4], [47, 11.1], [51.1, 11.9], [50.8, 9.4], [49, 6.5], [47.5, 4.2], [44, 1.2], [41.6, -1.7], [40.2, -2.7], [39.2, -4.7], [38.8, -6.5], [39.5, -8.5], [40.5, -10.7], [40.6, -14.5], [39, -17], [35.8, -19], [34.9, -20.5], [35.5, -23.5], [32.9, -25.5], [32.6, -27.5], [31.2, -29.6], [28.5, -32.7], [25.7, -33.9], [22, -34.1], [19.8, -34.8], [18.4, -34], [18.2, -32], [17, -29], [15.2, -26.8], [14.5, -22.8], [12.5, -18.6], [11.8, -16.5], [13.5, -12.5], [13.3, -9], [12.3, -6], [11.8, -4.6], [9.5, -2.4], [8.8, -0.8], [9.5, 1], [9.8, 2.5], [9.7, 3.8], [8.9, 4.5], [7.1, 4.4], [5.9, 4.3], [5, 5.7], [4.2, 6.3], [1.2, 6], [-2, 4.8], [-4.5, 5.2], [-7.6, 4.4], [-9.2, 5.6], [-11.4, 6.9], [-13.2, 8.7], [-14.9, 10.9], [-16.7, 12.4], [-17.4, 14.7], [-16.5, 16], [-16.2, 19], [-17, 21], [-15.9, 23.8], [-14.5, 26.2], [-12.9, 27.9], [-10.2, 29.3], [-9.7, 31.3], [-7.5, 33.6]];
const MADA: P2[] = [[49.3, -12.1], [50.4, -15.6], [49, -18.5], [47.3, -24.8], [45.2, -25.5], [43.4, -22.5], [44.4, -19.8], [44, -16.8], [46.8, -15.5]];
const ARABIA: P2[] = [[34.3, 31.2], [35, 29.4], [37, 25.5], [39.2, 21.2], [42.6, 16.5], [43.6, 12.8], [48, 14], [52.2, 15.7], [56, 18], [59.8, 22.5], [80, 24], [80, 60], [27, 60], [27, 37], [30.6, 36.8], [36, 36.6], [35.9, 34.5]];
const EUROPE: P2[] = [[-9, 37], [-5.6, 36], [-2, 36.8], [0, 39], [3.2, 42.2], [7, 43.6], [10.4, 43], [13.5, 40.8], [16, 38], [18.4, 40.2], [13, 44.5], [19.5, 41.5], [22.5, 36.6], [24, 40.5], [27, 41], [27, 70], [-9, 70]];
const CAM: P2[] = [[8.6, 4.8], [9, 5.9], [10.1, 7], [11, 6.7], [11.8, 7], [12.2, 8.4], [13.2, 9.6], [13.6, 10.8], [14.5, 11.5], [14.2, 12.6], [14.1, 13.1], [14.9, 12.2], [15.1, 10.8], [15.7, 10], [14.2, 10], [15.1, 8.5], [15.4, 7.6], [14.5, 6.2], [14.5, 5], [15.1, 4], [16.1, 2.9], [16, 1.7], [14.3, 2.2], [13.3, 2.2], [11.3, 2.25], [9.8, 2.3], [9.7, 3.8], [8.9, 4.5]];
const NYOS: P2 = [10.3, 6.44];
const S = 14.2, X = (lon: number) => (lon - 17) * S, Y = (lat: number) => -(lat - 1) * S;
const pr = (p: P2[]) => p.map(([a, b]): P2 => [X(a), Y(b)]);
export const PIN: P2 = [540, 800];

/** Africa seen from space, flying down to Cameroon. pin: frame the pin lands; lit: frame Cameroon lights up; zoom: [from, to] frames. */
export const AfricaMap: React.FC<{ f: number; zoom: [number, number]; pin: number; lit: number }> = ({ f, zoom, pin, lit }) => {
  const z = ramp(f, zoom[0], zoom[1]), s = Math.exp(mix(Math.log(1.02 + 0.0006 * f), Math.log(5.6), z)) * (1 + 0.0012 * Math.max(0, f - zoom[1]));
  const w = (s - 1.02) / (5.6 - 1.02), k = clamp01(w * (5.6 / s)); // keep Nyos sliding steadily to the middle
  const cx = mix(0, X(NYOS[0]), k), cy = mix(0, Y(NYOS[1]), k);
  const l = ramp(f, lit - 5, lit + 5), d = springAt(f, pin - 5, 13, 200);
  const sw = (q: number) => q / s;
  return (
    <Full>
      <defs>
        <radialGradient id="afsea" cx="0.5" cy="0.42" r="0.75"><stop offset="0" stopColor="#4FB7DB" /><stop offset="0.6" stopColor="#1F7FB4" /><stop offset="1" stopColor="#0F4C7E" /></radialGradient>
        <linearGradient id="afland" gradientUnits="userSpaceOnUse" x1="0" y1={Y(37)} x2="0" y2={Y(-35)}><stop offset="0" stopColor="#E7CC8A" /><stop offset="0.27" stopColor="#E9C77A" /><stop offset="0.38" stopColor="#B7BE62" /><stop offset="0.48" stopColor="#4E9A47" /><stop offset="0.6" stopColor="#5FA54C" /><stop offset="0.74" stopColor="#B9B862" /><stop offset="1" stopColor="#C9A763" /></linearGradient>
        <clipPath id="afclip"><path d={poly(pr(AFRICA))} /></clipPath>
      </defs>
      <rect width={1080} height={1920} fill="url(#afsea)" />
      <g transform={`translate(${PIN[0]} ${PIN[1]}) scale(${s}) translate(${-cx} ${-cy})`}>
        {[-60, -45, -30, -15, 0, 15, 30, 45, 60].map((q) => <path key={q} d={`M -900 ${Y(q)} H 900 M ${X(q + 15)} -900 V 1100`} stroke="#fff" strokeOpacity={0.16} strokeWidth={sw(2)} fill="none" />)}
        {[ARABIA, EUROPE].map((p, i) => <path key={i} d={poly(pr(p))} fill="#D9C493" opacity={0.55} />)}
        <path d={poly(pr(AFRICA))} fill="#062A48" opacity={0.35} transform={`translate(${sw(16)} ${sw(22)})`} />
        <path d={poly(pr(AFRICA))} fill="none" stroke="#BFEBF5" strokeOpacity={0.55} strokeWidth={sw(26)} strokeLinejoin="round" />
        <path d={poly(pr(AFRICA))} fill="url(#afland)" stroke="#FFF6D8" strokeWidth={sw(5)} strokeLinejoin="round" />
        <path d={poly(pr(MADA))} fill="#8DB457" stroke="#FFF6D8" strokeWidth={sw(4)} strokeLinejoin="round" />
        <g clipPath="url(#afclip)">
          {[[8, 24, 9, 3], [22, 22, 8, 2.4], [0, 20, 7, 2], [27, 27, 5, 2], [38, 8.5, 4, 3], [29, -29, 4, 2], [21, -24, 5, 3], [20, 0, 9, 4], [25, -3, 7, 3], [12, -1, 3, 3]].map(([a, b, c, e], i) => <ellipse key={i} cx={X(a)} cy={Y(b)} rx={c * S} ry={e * S} fill={i < 4 ? "#F4DFA6" : i < 7 ? "#A98E50" : "#2F7D3B"} opacity={0.35} />)}
          <path d={poly([[X(31), Y(31)], [X(32.5), Y(25)], [X(31), Y(20)], [X(33), Y(15)], [X(32), Y(9)], [X(31.6), Y(3)]], false)} stroke="#2F8FC2" strokeWidth={sw(6)} fill="none" strokeLinejoin="round" />
          <path d={poly([[X(12.4), Y(-6)], [X(16), Y(-3)], [X(19), Y(1.6)], [X(24), Y(2)], [X(25.5), Y(-3)]], false)} stroke="#2F8FC2" strokeWidth={sw(6)} fill="none" strokeLinejoin="round" />
          <path d={poly([[X(6.2), Y(4.4)], [X(6.7), Y(7.5)], [X(4.5), Y(11.5)], [X(0), Y(16.5)], [X(-5), Y(15)], [X(-9.5), Y(11)]], false)} stroke="#2F8FC2" strokeWidth={sw(6)} fill="none" strokeLinejoin="round" />
          <ellipse cx={X(33)} cy={Y(-1)} rx={1.5 * S} ry={1.4 * S} fill="#2F8FC2" /><ellipse cx={X(14.1)} cy={Y(13.2)} rx={0.5 * S} ry={0.3 * S} fill="#2F8FC2" />
        </g>
        <path d={poly(pr(CAM))} fill="#F2602A" fillOpacity={0.25 + 0.65 * l} stroke="#fff" strokeWidth={sw(4 + 6 * l)} strokeLinejoin="round" />
        {[[9.17, 4.2, 3], [10.6, 6.2, 2.2], [10, 5.6, 2], [11, 7, 2], [12.6, 7.3, 2.4], [10.2, 7, 1.7]].map(([a, b, q], i) => <path key={i} d={`M ${X(a) - q * 1.7} ${Y(b)} L ${X(a)} ${Y(b) - q * 2.3} L ${X(a) + q * 1.7} ${Y(b)} Z`} fill="#7E2C16" opacity={0.75 * z} />)}
      </g>
      {[0, 1, 2].map((i) => { const x = ((f * 2.4 + i * 520) % 1700) - 300, y = [300, 1180, 1500][i]; return <g key={i} opacity={0.75 * (1 - z * 0.5)} transform={`translate(${x} ${y}) scale(${1.1 + 0.9 * z})`}><ellipse cx={0} cy={0} rx={150} ry={26} fill="#fff" /><circle cx={-40} cy={-16} r={36} fill="#fff" /><circle cx={22} cy={-26} r={46} fill="#fff" /></g>; })}
      {d > 0 ? (
        <g transform={`translate(${PIN[0]} ${PIN[1]})`}>
          <circle r={20 + 130 * ramp(f, pin, pin + 16)} fill="none" stroke="#fff" strokeWidth={8} opacity={1 - ramp(f, pin, pin + 16)} />
          <ellipse rx={34 * d} ry={11 * d} fill="#000" opacity={0.35} />
          <g transform={`translate(0 ${-(1 - d) * 700})`}><path d="M 0 0 C -20 -56 -66 -84 -66 -136 A 66 66 0 1 1 66 -136 C 66 -84 20 -56 0 0 Z" fill="#1D86D8" stroke="#fff" strokeWidth={9} /><path d="M 0 -176 q 30 34 30 52 a 30 30 0 1 1 -60 0 q 0 -18 30 -52 Z" fill="#fff" /></g>
        </g>
      ) : null}
    </Full>
  );
};
