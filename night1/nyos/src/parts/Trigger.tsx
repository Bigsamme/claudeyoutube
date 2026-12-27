import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { sans } from "../../../../templates/remotion/fonts";
import { CaptionShade, Plate } from "../../../../templates/remotion/Film";
import { cue, cueEnd } from "../film";
import { GAS_END, GAS_RED, LAKE_END } from "./Lake";
import { Big, Bottle, Bubbles, Cam, camAt, clamp01, Cliff, curve, DAY, DUSK, Full, lerpC, lerpLook, mix, P2, Puff, ramp, random, rnd, Section, springAt, SURF } from "./common";

const c = (p: string) => cue("trigger", p), e = (p: string) => cueEnd("trigger", p);
const lin = (t: number) => t;

const DayCard: React.FC<{ f: number; flip: number; out: number }> = ({ f, flip, out }) => {
  const p = ramp(f, flip, flip + 9), o = ramp(f, out, out + 10, (t) => t * t), day = p > 0.5;
  if (o >= 1) return null;
  const num: React.CSSProperties = { position: "absolute", left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 600, lineHeight: 1, letterSpacing: "-0.03em", color: "#1B2430", fontVariantNumeric: "tabular-nums" };
  const h = mix(300, 460, p);
  return (
    <div style={{ position: "absolute", left: 330, top: 190 - o * 800, width: 420, height: h, rotate: `${Math.sin(f * 0.1) * 0.6}deg`, scale: `${1 + 0.1 * p}`, transformOrigin: "50% 0" }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 30, background: "#fff", boxShadow: "0 18px 50px rgba(0,0,0,.4)", overflow: "hidden" }}><div style={{ height: mix(74, 112, p), background: "#D8412F" }} /></div>
      {[90, 310].map((x) => <div key={x} style={{ position: "absolute", left: x, top: -24, width: 22, height: 60, borderRadius: 11, background: "#3A4552" }} />)}
      {day ? <><div style={{ ...num, top: 38, fontSize: 60, color: "#fff", letterSpacing: "0.02em" }}>AUGUST</div><div style={{ ...num, top: 128, fontSize: 236 }}>21</div><div style={{ ...num, top: 378, fontSize: 60, color: "#5A6675" }}>1986</div></> : <div style={{ ...num, top: 104, fontSize: 158 }}>1986</div>}
      {p > 0 && p < 1 ? <div style={{ position: "absolute", left: 0, right: 0, top: 74, height: (h - 74) * Math.abs(1 - 2 * p), borderRadius: "0 0 30px 30px", background: "linear-gradient(#fff,#DCE3EA)", borderBottom: "4px solid #B9C4CF" }} /> : null}
    </div>
  );
};

export const Trigger: React.FC = () => {
  const f = useCurrentFrame();
  const aug = c("august"), some = c("something"), shakes = c("shakes"), slide = c("landslide"), nob = c("nobody"), deep = c("the deep"), rises = c("rises"), press = c("the pressure"), all = c("and all"), gas = c("gas fizzes"), fizz = c("fizzes out"), cut = c("at once");
  const look = lerpLook(DAY, DUSK, ramp(f, 0, aug + 12)), hit = f >= shakes - 2 ? Math.exp(-(f - shakes + 2) / 22) : 0, splashAt = slide + 21, splash = f - splashAt;
  const q = Math.max(hit, f > gas ? 0.7 : 0, splash > 0 ? 0.7 * Math.exp(-splash / 20) : 0);
  const cam0 = camAt(f, [[0, ...LAKE_END], [some, 1.08, 540, 900], [shakes + 6, 1.16, 540, 850], [e("the lake"), 1.16, 540, 850], [slide - 4, 1.72, 800, 640], [deep - 6, 1.72, 790, 650], [deep + 16, 1, 540, 860], [all, 1, 540, 860], [gas, 0.94, 560, 700], [cut, 0.98, 560, 640]]);
  const jit = 16 * hit + (f > gas ? 7 : 0), cam = [cam0[0], cam0[1] + rnd(`cx${f}`) * jit, cam0[2] + rnd(`cy${f}`) * jit] as const;
  const sl = ramp(f, slide - 5, slide + 24, lin), ghost = springAt(f, slide + 8, 18, 120) * (1 - ramp(f, deep - 6, deep + 6));
  const up = ramp(f, deep + 4, press + 4), head = mix(GAS_END + 30, SURF + 26, up), boil = ramp(f, gas - 8, fizz + 4), gasTop = mix(GAS_END, SURF + 14, boil);
  const gasC = lerpC(GAS_RED, "#FFF4EA", boil), glow = 0.5 + 0.5 * Math.sin(f * 0.25);
  const wd = (y: number) => 74 + 30 * clamp01((y - GAS_END - 40) / 160) + 70 * clamp01((GAS_END - 20 - y) / 180) + 20 * Math.sin(y * 0.03 + f * 0.25);
  const ys = new Array(10).fill(0).map((_, i) => mix(GAS_END + 230, head, i / 9)), sway = (y: number) => 540 + Math.sin(y * 0.016 - f * 0.12) * 20;
  const plume = curve([...ys.map((y): P2 => [sway(y) - wd(y), y]), [sway(head), head - 60], ...[...ys].reverse().map((y): P2 => [sway(y) + wd(y + 40), y])], true);
  const pr = 1 - 0.9 * ramp(f, press + 6, e("pressure drops") - 2, (t) => t * t * (3 - 2 * t)), gs = springAt(f, rises, 16, 140) * (1 - ramp(f, all - 8, all));
  const pop = c("all that") - 2, bS = springAt(f, all - 9, 17, 140), fl = Math.max(0, f - pop);
  const foam = f > gas ? new Array(64).fill(0).map((_, i): [number, number, number] => { const L = 34, age = ((f - gas) + random(`fa${i}`) * L * 1.0) % L, born = f - gas - age > -L * 0.5, p = age / L, g = ramp(f, gas, gas + 12), k = rnd(`fk${i}`); const h = (560 + 330 * random(`fh${i}`)) * g; return born ? [540 + k * (70 + 330 * p * p), SURF + 10 - h * (1 - (1 - p) ** 2.4) + 200 * p ** 4, (34 + 74 * p) * (0.7 + 0.6 * random(`fr${i}`)) * g] : [0, 0, 0]; }).filter((p) => p[2] > 2).sort((a, b) => a[1] - b[1]) : [];
  return (
    <AbsoluteFill style={{ background: "#2C1C30" }}>
      {f < cut ? (
        <>
          <Full>
            <Cam c={cam}>
              <Section id="tr" look={look} t={f} gasTop={gasTop} gasColor={gasC} gasA={0.75 + 0.2 * glow * (1 - boil) + 0.2 * boil} heat={1} wave={q}
                under={<Bubbles n={26} seed="pipe" y0={2200} y1={1150} path={(p, k) => 540 + k * mix(80, 130, p)} r={[7, 17]} rise={0.011} t={f + 543} color="#F7FBE0" />}
                water={<>
                  {up > 0 ? <><defs><linearGradient id="plg" gradientUnits="userSpaceOnUse" x1="0" y1={SURF} x2="0" y2={GAS_END + 170}><stop offset="0" stopColor={lerpC(gasC, "#FFFFFF", 0.35)} /><stop offset="0.6" stopColor={gasC} /><stop offset="1" stopColor={gasC} stopOpacity="0" /></linearGradient></defs><path d={plume} fill="url(#plg)" stroke="url(#plg)" strokeWidth={26} strokeOpacity={0.45} strokeLinejoin="round" />
                    <Bubbles n={40} seed="pl" y0={1150} y1={head} path={(p, k) => sway(mix(1150, head, p)) + k * mix(150, 90, p)} r={[7, 14]} rise={0.022} t={f} grow={2.6} opacity={Math.min(1, up * 3)} /></> : null}
                  <Bubbles n={26} seed="wt" y0={1180} y1={gasTop + 10} path={(_, k) => 540 + k * 200} r={[5, 12]} rise={0.016 + 0.03 * boil} t={f + 543} />
                  {boil > 0 ? <Bubbles n={46} seed="bo" y0={1170} y1={SURF + 10} path={(p, k) => 540 + k * mix(150, 400, p)} r={[10, 26]} rise={0.05} t={f} grow={1.2} opacity={boil} /> : null}
                </>}
                over={<>
                  {hit > 0.02 ? [0, 1, 2, 3].map((i) => { const p = ((f - shakes + 2) / 34 + i / 4) % 1; return f - shakes + 2 > i * 8 ? <ellipse key={i} cx={540} cy={574} rx={60 + 380 * p} ry={5 + 27 * p} fill="none" stroke="#fff" strokeWidth={7} opacity={(1 - p) * Math.min(1, hit * 3)} /> : null; }) : null}
                  <Cliff look={look} t={f} slide={sl} ghost={ghost} />
                  {sl > 0.1 && sl < 1 ? <Puff pts={new Array(9).fill(0).map((_, i): [number, number, number] => [930 - sl * 60 + rnd(`dx${i}`) * 50, 330 + sl * 260 + rnd(`dy${i}`) * 90, (14 + 26 * random(`dr${i}`)) * Math.min(1, sl * 3)])} hi="#D9A9A0" mid="#B07F84" lo="#7E5566" opacity={0.75 * (1 - ramp(f, slide + 14, slide + 24))} /> : null}
                  {splash > 0 && splash < 34 ? new Array(34).fill(0).map((_, i) => { const v = 7 + 13 * random(`sv${i}`), a = rnd(`sa${i}`), x = 800 + a * 7 * splash, y = 602 - v * splash + 0.52 * splash * splash; return y < 612 ? <circle key={i} cx={x} cy={y} r={7 + 13 * random(`sr${i}`)} fill="#fff" stroke="#9FB2E8" strokeWidth={3} /> : null; }) : null}
                  {splash > 0 && splash < 40 ? [0, 1].map((i) => { const p = clamp01((splash - i * 9) / 30); return p > 0 ? <ellipse key={i} cx={790} cy={590} rx={30 + 210 * p} ry={6 + 16 * p} fill="none" stroke="#fff" strokeWidth={7} opacity={1 - p} /> : null; }) : null}
                  {foam.length ? <Puff pts={foam} hi="#FFFFFF" mid="#F3E4EC" lo="#B08FBF" /> : null}
                </>}
              />
            </Cam>
            {bS > 0 ? <g transform={`translate(${(1 - bS) * 520} 0)`}>
              <Bottle id="tb" x={846} y={1540} s={0.86} t={f} cap={fl * 74} capRot={fl * 31} capX={-fl * 9} fizz={0.32 + 0.68 * ramp(f, pop, pop + 8)} level={mix(20, 0, ramp(f, pop, pop + 6))} shake={f > all - 2 && f < pop ? 7 : 0} />
              {f >= pop ? <Puff pts={new Array(22).fill(0).map((_, i): [number, number, number] => { const p = ((f - pop) * 0.05 + random(`bp${i}`)) % 1, g = Math.min(1, fl / 8); return [846 + rnd(`bx${i}`) * (26 + 110 * p * p), 890 - 330 * g * (1 - (1 - p) ** 2) + 90 * p ** 3, (16 + 34 * p) * g]; })} mid="#E3F3FA" lo="#8FB6D4" /> : null}
            </g> : null}
          </Full>
          <DayCard f={f} flip={aug - 6} out={e("the lake") - 2} />
          <Big x={650} y={330} text="?" at={nob - 2} out={deep - 8} size={420} edge="#2A1B57" />
          {gs > 0 ? (
            <div style={{ position: "absolute", left: 150, top: 1190, width: 760, height: 250, borderRadius: 40, background: "#1D1440", boxShadow: "0 20px 50px rgba(0,0,0,.45)", scale: `${gs}`, opacity: Math.min(1, gs * 2) }}>
              <div style={{ position: "absolute", left: 48, top: 36, fontFamily: sans, fontWeight: 600, fontSize: 76, lineHeight: 1, color: "#fff" }}>PRESSURE</div>
              <div style={{ position: "absolute", left: 48, top: 140, width: 664, height: 66, borderRadius: 33, background: "#3B2F6B", overflow: "hidden" }}><div style={{ width: `${pr * 100}%`, minWidth: 66, height: 66, borderRadius: 33, background: lerpC("#5CD0F2", "#FF6A4D", 1 - pr) }} /></div>
            </div>
          ) : null}
        </>
      ) : <><Sequence from={cut} layout="none"><Plate name="burst" offset={36} fallback="linear-gradient(#10264a, #cfe2f7 44%, #0a1c38)" style={{ filter: "brightness(1.12) contrast(1.12)", scale: `${1.12 + 0.002 * (f - cut)}` }} /></Sequence><CaptionShade strength={0.35} color="4,14,34" /></>}
      {f >= cut - 4 && f < cut + 8 ? <AbsoluteFill style={{ background: "#fff", opacity: 0.8 * (f < cut ? (f - cut + 4) / 4 : 1 - (f - cut) / 8) }} /> : null}
    </AbsoluteFill>
  );
};
