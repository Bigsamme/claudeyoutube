import React from "react";
import { Sequence, useCurrentFrame } from "remotion";
import { CaptionShade } from "../../../templates/remotion/Film";
import { cue, len } from "./film";
import { Clip, Pic, Shot, T, hit, mix, ramp, springAt } from "./kit";

const S = "dry", c = (p: string, n = 0) => cue(S, p, n);
const BURST = c("and then"), BACK = BURST + 60;

/** Blue sea drains to white salt, a wall of water bursts in, blue rushes back. */
export const Dry: React.FC = () => {
  const f = useCurrentFrame();
  const yr = c("less than"), jolt = hit(f, yr, 5);
  return (
    <>
      <Shot a={0} b={BURST + 8}>{() => <Clip name="drain" offset={36} />}</Shot>
      <T x={540} y={190} size={78} at={c("mediterranean")} out={BURST - 8}>MEDITERRANEAN SEA</T>
      <Shot a={BURST} b={BACK + 10} enter="right" n={6}>{() => <Sequence from={BURST} layout="none"><Clip name="burst" /></Sequence>}</Shot>
      <Shot a={BACK} b={len(S)} enter="iris" n={9} ox={420} oy={1250}>{() => <Sequence from={BACK} layout="none"><Clip name="drain" offset={174} /></Sequence>}</Shot>
      {f >= BACK && f < BACK + 10 ? <Pic>{[0, 1].map((i) => <circle key={i} cx={420} cy={1250} r={30 + 1700 * ramp(f, BACK - 1, BACK + 9, (t) => t * t) + i * 50} fill="none" stroke="#FFFFFF" strokeOpacity={0.9 - 0.5 * i} strokeWidth={50} />)}</Pic> : null}
      <CaptionShade strength={0.25} color="6,40,70" />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + 0.03 * jolt})` }}>
        <T x={540} y={330} size={120} at={yr - 1}>UNDER</T>
        <T x={540} y={490} size={mix(150, 176, springAt(f, c("two years"), 12, 200))} at={yr + 5} color="#FFE14D">2 YEARS</T>
      </div>
    </>
  );
};
