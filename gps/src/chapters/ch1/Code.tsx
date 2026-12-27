import React from "react";
import { random, useCurrentFrame } from "remotion";
import { hit, mix, ramp } from "../../../../templates/remotion/math";
import { PAPER } from "../../kit/palettes";
import { cues } from "../../kit/timing";
import { Label, sans, Sat, Svg, Text } from "../../kit/ui";

const { cue } = cues("ch1");
export const N = 31;
/** 31-chip pseudo-random code from a five-stage shift register, the short cousin of the ten-stage ones GPS uses. */
export const CODE = (() => {
  const s = [1, 0, 1, 1, 0];
  return new Array(N).fill(0).map(() => {
    const out = s[4];
    s.unshift(s[4] ^ s[1]);
    s.pop();
    return out;
  });
})();
const CODES = [0, 1, 2, 3].map((k) => (k === 1 ? CODE : CODE.map((_, i) => (random(`sat${k}-${i}`) > 0.5 ? 1 : 0))));
const mod = (i: number) => ((i % N) + N) % N;
const DELAY = 9; // chips the signal arrives late
/** Correlation of the received row with the copy slid by s chips: +1 per matching chip, -1 per mismatch, over the whole row. */
const corrInt = (s: number) => CODE.reduce((sum, _, p) => sum + (CODE[mod(p - DELAY)] === CODE[mod(p - s)] ? 1 : -1), 0) / N;
const corr = (s: number) => mix(corrInt(Math.floor(s)), corrInt(Math.floor(s) + 1), s - Math.floor(s)); // exact for square chips

const X0 = 360;
const CW = 46;
const RH = 84;
const Chips: React.FC<{ code: number[]; x: number; y: number; k?: number; shift?: number; color: string; shown?: number; digits?: number; start?: number }> = ({ code, x, y, k = 1, shift = 0, color, shown = 1, digits = 1, start = 0 }) => {
  const id = React.useId();
  const first = Math.floor(shift);
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <clipPath id={id}><rect x={-3} y={-20} width={Math.max(0, N * CW * shown + 6)} height={RH + 40} /></clipPath>
      <g clipPath={`url(#${id})`}>
        {new Array(N + 1).fill(0).map((_, c) => {
          const i = c - 1 + (shift - first); // screen column, may be fractional
          const v = code[mod(c - 1 - first)];
          const [a, b] = [Math.max(0, i), Math.min(N, i + 1)];
          if (b - a <= 0.001) return null;
          return (
            <g key={c}>
              <rect x={a * CW + 1.5} y={0} width={Math.max(0, (b - a) * CW - 3)} height={RH} fill={v ? color : PAPER.panel} stroke={color} strokeWidth={3} />
              {digits > 0 && b - a > 0.8 ? <text x={(i + 0.5) * CW} y={RH / 2 + 12} textAnchor="middle" fontFamily={sans} fontWeight={600} fontSize={34} fill={v ? "#fff" : color} opacity={digits}>{v}</text> : null}
            </g>
          );
        })}
      </g>
      {start > 0 ? <path d={`M${shift * CW} ${-14}V${RH + 14}`} stroke={PAPER.red} strokeWidth={8} strokeLinecap="round" opacity={start} /> : null}
    </g>
  );
};

/** Code matching: a fingerprint per satellite, then the phone's copy slides until the rows agree. */
export const Code: React.FC = () => {
  const f = useCurrentFrame();
  const first = cue("Every satellite");
  const pack = ramp(f, cue("phone knows") - 6, cue("every pattern") + 4);
  const play = ramp(f, cue("So it") - 6, cue("its own copy") + 8);
  const recv = ramp(f, cue("own copy") - 2, cue("own copy") + 22);
  const s0 = cue("slides that");
  const lock = cue("line up") + 2;
  const s = 11.6 * ramp(f, s0, lock - 18, (t) => t * t * (3 - 2 * t)) - (11.6 - DELAY) * ramp(f, lock - 16, lock);
  const seen = f < lock - 18 ? s : 11.6;
  const sliding = ramp(f, s0 - 12, s0);
  const travel = ramp(f, cue("had to") - 2, cue("slide is") + 10);
  const CX = 960, CY = 540, k = mix(1, 0.6, pack);
  const rowY = (i: number) => mix(235 + i * 170, CY - 190 + i * 106, pack);
  const rowX = mix(X0, CX - (N * CW * 0.6) / 2, pack);
  // phone body: landscape around all four codes, then the small icon beside its row
  const ph = { x: mix(CX, 225, play), y: mix(CY, 462, play), w: mix(1040, 62, play), h: mix(520, 112, play), r: mix(60, 13, play) };
  const [SY, PY] = [190, 420];
  const base = 900, amp = 230;
  const nodes = [...new Array(Math.floor(seen) + 1).fill(0).map((_, i) => i), seen];
  const cx = X0 + s * CW;
  const cy = base - corr(s) * amp;
  const agree = CODE.map((_, p) => { const g = (q: number) => (CODE[mod(p - DELAY)] === CODE[mod(q)] ? 1 : 0); const fl = Math.floor(s); return mix(g(p - fl), g(p - fl - 1), s - fl); });
  const locked = f >= lock;
  return (
    <>
      <Svg>
        {/* opening question: one phone, listening */}
        {f < first + 24 ? <g opacity={ramp(f, cue("How does") - 14, cue("How does")) * (1 - ramp(f, first - 4, first + 14))}>
          <rect x={CX - 130} y={CY - 250} width={260} height={500} rx={44} fill={PAPER.ink} /><rect x={CX - 114} y={CY - 234} width={228} height={468} rx={32} fill={PAPER.panel} />
          <circle cx={CX} cy={CY} r={26} fill="#1673FF" />
          {[0, 1, 2].map((i) => { const t = ((f - cue("How does") + i * 20) % 60) / 60; return <g key={i} fill="none" stroke={PAPER.blue} strokeWidth={7} opacity={ramp(t, 0, 0.3) * (1 - ramp(t, 0.8, 1))}>{[-1, 1].map((d) => <path key={d} d={`M${CX + d * (700 - 500 * t)} ${CY - 170}Q${CX + d * (700 - 500 * t + 70)} ${CY} ${CX + d * (700 - 500 * t)} ${CY + 170}`} />)}</g>; })}
        </g> : null}
        {pack > 0 ? <g opacity={ramp(pack, 0, 0.6)}><rect x={ph.x - ph.w / 2} y={ph.y - ph.h / 2} width={ph.w} height={ph.h} rx={ph.r} fill={PAPER.ink} /><rect x={ph.x - ph.w / 2 + mix(20, 5, play)} y={ph.y - ph.h / 2 + mix(20, 5, play)} width={ph.w - mix(40, 10, play)} height={ph.h - mix(40, 10, play)} rx={ph.r * 0.7} fill={play > 0.9 ? "#1673FF" : PAPER.panel} /></g> : null}
        {[0, 2, 3, 1].map((i) => {
          const at = [first - 2, first + 16, first + 28, first + 40][i];
          const t = ramp(f, at, at + 40);
          if (t <= 0) return null;
          const mine = i === 1;
          const color = [PAPER.amber, PAPER.blue, PAPER.green, "#7A3E7C"][i];
          const wave = ramp(f, cue("fingerprint") - 6, cue("fingerprint") + 6) * (1 - pack) * 8 * Math.sin(f / 7 + i * 1.6);
          return (
            <g key={i}>
              <g opacity={ramp(f, at, at + 10) * (1 - ramp(pack, 0, 0.4))}><Sat x={225} y={rowY(i) + RH / 2} size={170} /></g>
              {mine || play < 1 ? <g opacity={mine ? 1 : 1 - ramp(play, 0, 0.5)}>
                <Chips code={CODES[i]} x={mine ? mix(rowX, X0, play) : rowX} y={(mine ? mix(rowY(i), PY, play) : rowY(i)) + wave} k={mine ? mix(k, 1, play) : k} shift={mine ? s : 0} color={color} shown={t} digits={ramp(f, cue("ones and") - 4, cue("ones and") + 10)} start={mine ? sliding : 0} />
              </g> : null}
            </g>
          );
        })}
        {recv > 0 ? <g>
          <g opacity={recv}><Sat x={225} y={SY + RH / 2 - 16} size={170} /></g>
          <Chips code={CODE} x={X0} y={SY} shift={DELAY} color={PAPER.ink} shown={recv} start={sliding} />
          {agree.map((g, p) => { const glint = locked ? 0.35 * hit((f - lock) % 70, p * 1.2, 6) : 0; return <rect key={p} x={X0 + p * CW + 9} y={347 - (g * 36 * recv) / 1 - glint * 14} width={CW - 18} height={Math.max(4, (g * 36 * recv + glint * 14) * 2)} rx={5} fill={locked ? PAPER.green : PAPER.line} />; })}
        </g> : null}
        {/* how well the rows agree, computed from the rows above; sits right under the copy's start */}
        {sliding > 0 ? <g opacity={sliding}>
          <path d={`M${X0} ${base}H${X0 + 14 * CW}`} stroke={PAPER.ink} strokeWidth={4} />
          <line x1={cx} x2={cx} y1={PY + RH + 14} y2={cy} stroke={PAPER.red} strokeWidth={4} strokeDasharray="4 12" strokeLinecap="round" />
          <polyline points={nodes.map((q) => `${X0 + q * CW},${base - corr(q) * amp}`).join(" ")} fill="none" stroke={PAPER.green} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
          <circle cx={cx} cy={cy} r={16 + 14 * hit(f, lock, 8)} fill={PAPER.green} stroke={PAPER.panel} strokeWidth={5} />
        </g> : null}
        {travel > 0 ? <g stroke={PAPER.red} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d={`M${X0} 572v44M${X0} 594H${X0 + DELAY * CW * travel}`} />
          {travel > 0.95 ? <path d={`M${X0 + DELAY * CW - 24} 576l22 18l-22 18`} /> : null}
        </g> : null}
      </Svg>
      <Label x={225} y={262} at={cue("own copy")} size={32} align="center" width={230}>Satellite</Label>
      <Label x={225} y={526} at={cue("own copy") + 4} size={32} align="center" width={230}>Phone</Label>
      <Text x={X0 + DELAY * CW + 60} y={546} at={cue("travel time", 1) - 3} size={92} color={PAPER.red}>Slide = travel time</Text>
      <Text x={1120} y={702} at={s0} size={92} color={locked ? PAPER.green : PAPER.ink}>{`${Math.round(agree.reduce((a, b) => a + b, 0))} of ${N}`}</Text>
      <Label x={1124} y={812} at={s0} size={38} color={PAPER.ink}>ones and zeros match</Label>
      <Label x={X0} y={924} at={s0} size={32}>How well the two rows agree</Label>
      <Label x={X0} y={985} at={s0 + 6} size={30}>Pattern shortened. Real ones have 1,023 chips, repeated 1,000 times a second.</Label>
    </>
  );
};
