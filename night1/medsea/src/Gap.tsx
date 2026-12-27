import React from "react";
import { useCurrentFrame } from "remotion";
import { cue, cueEnd, len } from "./film";
import { Arrow, Chip, Dim, Shot, T, clamp01, hit, mix, out3, ramp, random, springAt } from "./kit";
import { COAST, GIB, MapView, NARROW, Strait, proj } from "./Maps";
import { Balance, Tub } from "./Tub";
import { Pic } from "./kit";

const S = "gap", c = (p: string, n = 0) => cue(S, p, n), e = (p: string, n = 0) => cueEnd(S, p, n);
const ONE = c("the mediterranean only"), ZOOM = c("it's this gap"), NAR = c("at its narrowest"), RISE = c("around six"), TUB = c("and that's"), FLOW = c("because this"), CUT = c("so cut");

/** Relief map turns to face us, the coast lights up, one opening flashes, dive into the strait. */
const Overview: React.FC<{ f: number }> = ({ f }) => {
  const turn = 1 - ramp(f, 0, 40, out3), z = ramp(f, ZOOM - 4, ZOOM + 26, (t) => t * t * (3 - 2 * t));
  const k = 0.3 * Math.pow(11 / 0.3, z), hold = mix(0, 1, clamp01(z * 1.6));
  const v = { x: mix(-230, GIB[0], hold), y: mix(60, GIB[1], hold), k, sx: 540, sy: mix(900, 800, z) };
  const g = proj(v)(GIB), glow = ramp(f, ONE + 4, c("one natural") - 2), open = c("one natural"), pu = clamp01((f - open) / 6);
  return (
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(#0F4F8E,#2C8CC6)" }}>
      <div style={{ position: "absolute", inset: 0, transform: turn > 0.001 ? `perspective(1900px) rotateX(${turn * 56}deg) rotateZ(${turn * -24}deg) scale(${1 + turn * 0.55})` : undefined, transformOrigin: "50% 46%" }}>
        <MapView v={v} inMap={glow > 0 ? <g fill="none" strokeLinecap="round" opacity={1 - clamp01(z * 5)}>
          <path d={COAST} pathLength={1} stroke="#FFD43B" strokeOpacity={0.45} strokeWidth={26} strokeDasharray={`${glow} 1`} vectorEffect="non-scaling-stroke" />
          <path d={COAST} pathLength={1} stroke="#FFF6C2" strokeWidth={8} strokeDasharray={`${glow} 1`} vectorEffect="non-scaling-stroke" />
        </g> : null}>
          {f >= open ? <g opacity={1 - clamp01(z * 3)}>{[0, 1, 2].map((i) => { const q = ((f - open) / 26 + i / 3) % 1; return <circle key={i} cx={g[0]} cy={g[1]} r={18 + q * 110} fill="none" stroke="#FF3D2E" strokeWidth={14 * (1 - q)} opacity={pu} />; })}<circle cx={g[0]} cy={g[1]} r={16 * pu} fill="#FF3D2E" stroke="#FFFFFF" strokeWidth={6} />
            <Arrow a={[g[0] + 60, g[1] + 250]} b={[g[0] + 8, g[1] + 50]} w={42} t={springAt(f, open + 3)} c="#FF3D2E" /></g> : null}
        </MapView>
      </div>
      <T x={650} y={500} size={64} at={c("mediterranean only")} out={ZOOM - 6} color="#FFFFFF" edge="#1F5B2A" track="0.12em">EUROPE</T>
      <T x={560} y={1290} size={64} at={c("only has")} out={ZOOM - 6} color="#FFFFFF" edge="#8A5A20" track="0.12em">AFRICA</T>
      <T x={300} y={1190} size={76} at={open + 4} out={ZOOM - 6} color="#FFE14D" edge="#7A1208">1 OPENING</T>
    </div>
  );
};

/** Close on the gap: names, ruler, then the land rises and shuts it. */
const Close: React.FC<{ f: number }> = ({ f }) => {
  const inn = ramp(f, ZOOM + 14, ZOOM + 40, out3), push = ramp(f, NAR - 4, NAR + 26), k = mix(mix(9.2, 11, inn), 22, push);
  const sh = c("shut"), close = ramp(f, c("the land"), sh + 1, (t) => t * t * 0.4 + t * 0.6), back = ramp(f, RISE - 4, RISE + 24);
  const kk = mix(k, 13, back), v = { x: mix(1.5, 1, push), y: mix(2, 0.4, push), k: kk, sx: 540, sy: 800 }, j = hit(f, sh, 6) * 14;
  const p = proj(v), a = p(NARROW[0]), b = p(NARROW[1]), t = ramp(f, c("narrowest") - 3, e("narrowest"), out3) * (1 - ramp(f, RISE - 6, RISE + 2));
  const n0 = c("fourteen"), n1 = e("fourteen") - 2, km = Math.round(14 * ramp(f, n0 - 14, n1, out3)), yr = c("six million");
  const zoomT = 1 - ramp(f, NAR - 6, NAR + 2);
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translate(${j * Math.sin(f * 2.4)}px,${j * Math.cos(f * 3.1)}px)` }}>
      <Strait v={v} f={f} close={close} stream={0.5 * (1 - close)}>
        {close > 0 ? <g opacity={clamp01(close * 2.4)}>
          {/* rock sill pushed up out of the water */}
          <path d={`M${[...Array(25)].map((_, i) => { const an = (i / 24) * Math.PI * 2, R = (0.4 + 0.6 * close) * (0.86 + 0.28 * random(`si${i % 24}`)), q = p([1 + Math.cos(an) * 12.5 * R, 0.4 + Math.sin(an) * 5.2 * R]); return `${q[0].toFixed(1)} ${q[1].toFixed(1)}`; }).join("L")}Z`} fill="#A7743F" stroke="#E9C487" strokeWidth={10} strokeLinejoin="round" />
          {Array.from({ length: 16 }, (_, i) => { const q = p([1 + (random(`sj${i}`) - 0.5) * 17 * (0.4 + 0.6 * close), 0.4 + (random(`sk${i}`) - 0.5) * 5.4 * (0.4 + 0.6 * close)]), s = 26 * (0.3 + 0.7 * close) * (0.6 + random(`sl${i}`)); return <g key={i} transform={`translate(${q[0]} ${q[1]})`}><path d={`M${-s} ${s * 0.6}L0 ${-s}L${s} ${s * 0.6}Z`} fill="#D9A468" /><path d={`M0 ${-s}L${s} ${s * 0.6}H${s * 0.1}Z`} fill="#7C4E27" /></g>; })}
        </g> : null}
        {f >= RISE + 18 ? [-300, 0, 300].flatMap((dx, i) => [-1, 1].map((s) => { const g = springAt(f, c("slowly") + i * 4 - 14), wob = 14 * Math.sin(f / 5 + i), cx = 560 + dx * 0.9; return <Arrow key={`${dx}${s}`} a={[cx, 800 + s * (425 - wob)]} b={[cx, 800 + s * (225 - wob)]} w={74} t={g * (1 - ramp(f, sh + 14, sh + 22))} c="#FF6A2B" />; })) : null}
        {f >= sh ? Array.from({ length: 26 }, (_, i) => { const q = clamp01((f - sh) / 22), an = random(`du${i}`) * 6.28, r = 60 + 330 * q * (0.4 + random(`dv${i}`)); return <circle key={i} cx={550 + Math.cos(an) * r * 1.3} cy={805 + Math.sin(an) * r * 0.45} r={34 * (0.5 + random(`dw${i}`)) * (0.5 + q)} fill="#F2DDB4" opacity={0.75 * (1 - q)} />; }) : null}
        <Dim a={a} b={b} t={t} w={13} bar={48} c="#FFE14D" />
      </Strait>
      <T x={520} y={430} size={104} at={c("spain")} out={RISE - 6} track="0.06em" edge="#1F4A1E">SPAIN</T>
      <T x={500} y={1240} size={104} at={c("morocco")} out={RISE - 6} track="0.04em" edge="#6E4A12">MOROCCO</T>
      <div style={{ opacity: zoomT }}><Chip x={540} y={200} text="STRAIT OF GIBRALTAR" at={c("this gap") + 2} size={62} /></div>
      {f >= n0 - 14 ? <T x={815} y={640} size={136} at={n0 - 14} out={RISE - 6} color="#FFE14D">{`${km} km`}</T> : null}
      <T x={540} y={190} size={86} at={yr - 1} out={TUB + 4} color="#FFE14D">6 MILLION</T><T x={540} y={296} size={70} at={yr + 8} out={TUB + 4}>YEARS AGO</T>
      <T x={540} y={1010} size={150} at={sh} out={TUB + 4} color="#FFFFFF" edge="#7A2A08">SHUT</T>
    </div>
  );
};

const Bath: React.FC<{ f: number }> = ({ f }) => {
  const tap = 1 - ramp(f, TUB + 14, c("problem") - 1), out = ramp(f, c("loses") - 4, c("the sun") + 4, out3), river = ramp(f, c("rivers") - 8, e("rivers"), out3), rain = ramp(f, c("rain") - 10, e("rain"), out3);
  const bal = ramp(f, FLOW - 2, FLOW + 12) * (1 - ramp(f, CUT - 10, CUT)), tip = mix(0, 1, springAt(f, c("can put"), 9, 70)), st = c("starts to");
  const steps = [CUT + 6, c("off and"), st, c("shrink")], lv = 0.94 - steps.reduce((s, q) => s + 0.18 * ramp(f, q, q + 9, out3), 0) - 0.03 * ramp(f, FLOW, CUT);
  const z = ramp(f, CUT - 8, CUT + 24), pr = c("problem");
  return (
    <>
      <Pic><g transform={`translate(540 860) translate(0 ${110 * z}) scale(${1 + 0.2 * z}) translate(-540 -860)`}>
        <Tub f={f} level={lv} tap={tap} heat={ramp(f, c("the sun"), len(S))} out={out} river={river} rain={rain} notches={[0.94, ...steps.map((_, i) => 0.94 - 0.18 * (i + 1))].slice(0, 5).map((l, i) => ({ lv: l, o: i === 0 ? ramp(f, CUT, CUT + 5) : ramp(f, steps[i - 1] + 8, steps[i - 1] + 12) }))} />
        {bal > 0 ? <Balance x={540} y={1400} tip={tip} left={bal * out} right={bal * Math.max(river * 0.6, rain)} o={bal} /> : null}
      </g></Pic>
      <Chip x={190} y={500} text="ATLANTIC" at={TUB + 2} out={FLOW + 4} size={46} />
      <T x={620} y={470} size={420} at={pr - 1} out={FLOW - 4} color="#FF3D2E" edge="#FFFFFF" w={26}>!</T>
      <T x={215} y={1526} size={54} at={c("loses more")} out={CUT - 12} color="#FFFFFF" edge="#9A3A08">LOST</T>
      <T x={850} y={1526} size={54} at={c("rivers")} out={CUT - 12} color="#FFFFFF" edge="#0E4E86">GAINED</T>
    </>
  );
};

export const Gap: React.FC = () => {
  const f = useCurrentFrame();
  void f;
  return (
    <>
      <Shot a={0} b={ZOOM + 26}>{(g) => <Overview f={g} />}</Shot>
      <Shot a={ZOOM + 14} b={TUB + 10} enter="fade" n={8}>{(g) => <Close f={g} />}</Shot>
      <Shot a={TUB} b={len(S)} enter="up" n={10}>{(g) => <Bath f={g} />}</Shot>
    </>
  );
};
