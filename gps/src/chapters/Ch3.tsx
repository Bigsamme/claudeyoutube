import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { clamp01, hit, mix, ramp, springAt } from "../../../templates/remotion/math";
import anchorsB from "../anchors/b.json";
import { Cam, Globe } from "../kit/geo";
import { CityMap } from "../kit/Map";
import { ORBIT, PAPER, SLATE, STUDIO } from "../kit/palettes";
import { cues } from "../kit/timing";
import { BlueDot, ChapterTitle, Dial, Label, Phone, Plate, Plot, sans, Sat, Scene, serif, Svg, Text, usePal, W } from "../kit/ui";
import { Meet } from "./ch3/Meet";
import { Bank, Fork, Mast, Pylon, PYLON_ARMS, Tag, wave } from "./ch3/parts";

const { cue, end } = cues("ch3");
const fmt = (n: number) => Math.round(n).toLocaleString("en-US");
const out3 = Easing.out(Easing.cubic);
/** Clock hand that steps once per beat with a quick eased tick. t in beats. */
const tick = (t: number) => Math.floor(t) + ramp(t - Math.floor(t), 0, 0.2, out3);

/* ---------- 1. Rubidium, over plate B ---------- */
const HZ = 6834682610;
const Rubidium: React.FC = () => {
  const f = useCurrentFrame();
  const pal = usePal();
  const [cx, cy] = anchorsB.cell[Math.min(f, anchorsB.cell.length - 1)];
  const rb = cue("rubidium") - 3;
  const respond = cue("responds") - 3;
  const spin = cue("about six") - 2;
  const lock = cue("Lock") - 2;
  const clock = cue("a clock that") - 3;
  const drift = cue("only a few billionths") - 3;
  const n = HZ * ramp(f, spin, end("billion") + 6, Easing.inOut(Easing.quad));
  const locked = ramp(f, lock, lock + 16);
  const gone = ramp(f, drift - 10, drift, (t) => t);
  const waveOn = ramp(f, cue("one very precise") - 3, cue("microwave") + 10);
  const sat = ramp(f, cue("GPS satellite") - 2, cue("GPS satellite") + 14, out3) * (1 - ramp(f, rb - 12, rb));
  return (
    <>
      <Plate src="gps/shot_b.mp4" at={0} frames={758} />
      <ChapterTitle n={3} title="The clock problem" />
      <Svg>
        {sat > 0 ? (
          <g opacity={sat}>
            <Sat x={440} y={330 + 14 * Math.sin(f / 26)} size={560} rot={-4} />
            {[0, 1, 2].map((i) => { const s = springAt(f, cue("several") - 2 + i * 9, 15, 140); return s > 0 ? <Dial key={i} x={230 + i * 210} y={660} r={84 * s} turn={tick(f / 30) / 12} /> : null; })}
          </g>
        ) : null}
        {f >= rb && gone < 1 ? (
          <g opacity={1 - gone}>
            <path d={`M116 330H${590}L${cx - 60} ${cy - 40}`} fill="none" stroke={pal.ink} strokeWidth={4} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ramp(f, rb + 4, rb + 26)} />
            <circle cx={cx - 60} cy={cy - 40} r={9 * ramp(f, rb + 22, rb + 30)} fill={pal.ink} />
            {[0, 1, 2, 3, 4, 5].map((i) => { const a = respond + i * 30; return f >= a && f < a + 40 ? <circle key={i} cx={cx} cy={cy} r={50 + (f - a) * 3.4} fill="none" stroke="#FFF3DC" strokeWidth={5} opacity={0.75 * (1 - (f - a) / 40)} /> : null; })}
            {waveOn > 0 ? <path d={wave(116, 116 + 660 * waveOn, 470, 44, 96, f / 3.4)} fill="none" stroke={locked > 0.5 ? pal.blue : pal.amber} strokeWidth={8} strokeLinecap="round" /> : null}
            {locked > 0 ? [-1, 1].map((s) => { const x = 446 + s * (400 - 46 * locked); return <path key={s} d={`M${x - s * 28} 590H${x}V732H${x - s * 28}`} fill="none" stroke={pal.blue} strokeWidth={7} opacity={locked} />; }) : null}
          </g>
        ) : null}
        {f >= clock ? <Dial x={236} y={gone > 0 ? mix(926, 760, ramp(f, drift - 10, drift + 12)) : 926} r={mix(100, 126, gone) * springAt(f, clock, 16, 130)} turn={tick((f - clock) / 30) / 12} /> : null}
      </Svg>
      {f >= rb ? <Text y={218} at={rb} out={drift - 10} size={96}>Rubidium<span style={{ opacity: ramp(f, cue("vapor") - 3, cue("vapor") + 8) }}> vapor</span></Text> : null}
      {f >= spin ? <Text x={446} y={598} at={spin} out={drift - 10} size={112} align="center" width={700} color={locked > 0.5 ? pal.blue : pal.ink}>{fmt(n)}</Text> : null}
      {f >= spin ? <Label x={446} y={746} at={cue("cycles every") - 3} out={drift - 10} size={40} align="center" width={700} color={pal.ink}>cycles per second</Label> : null}
      {f >= drift - 2 ? <Text y={290} at={drift} size={112} width={740}>A few billionths<br />of a second</Text> : null}
      {f >= drift - 2 ? <Label x={400} y={734} at={cue("in a day") - 3} size={44} color={pal.ink}>of drift in a day</Label> : null}
    </>
  );
};

/* ---------- 2. Quartz ---------- */
const LIVE = cue("But it can drift") + 20; // the graph runs in real time from here: 30 frames = 1 s
const Quartz: React.FC = () => {
  const f = useCurrentFrame();
  const pal = usePal();
  const z = ramp(f, cue("sliver") - 6, end("quartz"), Easing.inOut(Easing.cubic));
  const k = 26 ** z; // zoom from phone to crystal
  const [px, py] = [mix(960, 420, z), mix(450, 500, z)];
  const alarm = cue("perfectly good") - 6;
  const graph = cue("But it can") - 4;
  const s = Math.max(0, (f - LIVE) / 30);
  const n = Math.floor(s);
  const X = (v: number) => 960 + v * 88;
  const Y = (v: number) => 850 - v * 58;
  const meters = cue("distances go") - 3;
  const bell = f > cue("an alarm") - 3 && f < graph ? Math.sin(f * 1.9) * 2.2 : 0;
  const ph = springAt(f, alarm, 18, 90) - ramp(f, graph - 6, graph + 10, Easing.in(Easing.cubic));
  return (
    <>
      {k < 9 ? (
        <div style={{ position: "absolute", inset: 0, transformOrigin: "960px 450px", transform: `translate(${px - 960}px, ${py - 450}px) scale(${k})`, opacity: 1 - ramp(k, 3, 8, (t) => t) }}>
          <Phone x={760} y={130} screen="#2E4A44">
            <svg width="100%" height="100%" viewBox="0 0 374 794">
              {[[40, 90, 130, 130], [205, 70, 120, 90], [50, 260, 70, 60], [40, 470, 290, 260], [240, 370, 90, 70], [60, 370, 110, 60]].map(([x, y, w, h], i) => <rect key={i} x={x} y={y} width={w} height={h} rx={8} fill={i === 3 ? "#1C2A28" : "#46635B"} stroke="#D9A441" strokeWidth={2} />)}
              <rect x={156} y={270} width={62} height={74} rx={6} fill="#EBD8BF" />
            </svg>
          </Phone>
        </div>
      ) : null}
      <Svg>
        <Fork x={px} y={py - 26 * z} h={23 * k} flex={Math.sin(f * 1.25) * 0.9} ghost={ramp(z, 0.8, 1)} />
        {f > cue("cheap") - 3 && f < graph + 12 ? <Tag x={650} y={210} text="$" w={130} swing={10 * Math.sin((f - cue("cheap")) / 7) * Math.exp(-(f - cue("cheap")) / 30)} opacity={ramp(f, cue("cheap") - 3, cue("cheap") + 7) * (1 - ramp(f, graph, graph + 10))} /> : null}
        <g opacity={ramp(f, cue("tiny") - 3, cue("tiny") + 8)} stroke={pal.ink} strokeWidth={4}>
          <path d={`M210 175V${175 + 578 * ramp(f, cue("tiny") - 3, cue("tiny") + 14)}M192 175h36M192 753h36`} />
        </g>
      </Svg>
      <Label x={180} y={440} at={cue("tiny")} align="right" color={pal.ink} width={120}>3 mm</Label>
      <Text x={420} y={852} at={end("quartz") - 5} size={64} align="center" width={700}>Quartz crystal</Text>
      <Label x={420} y={934} at={end("quartz") + 8} size={30} align="center" width={700}>32,768 vibrations a second, slowed down here</Label>
      {ph > 0 && f > alarm ? (
        <Phone x={1130} y={150 + (1 - ph) * 900} w={390} h={790} rot={bell} screen="#F7EAD8">
          <div style={{ textAlign: "center", color: pal.ink, fontFamily: serif, fontSize: 132, marginTop: 170 }}>7:00</div>
          <svg width="100%" height={300} viewBox="0 0 365 300">
            <g transform={`rotate(${bell * 5} 182 40)`} fill={pal.amber}><path d="M182 40c-52 0-66 42-66 84 0 40-14 52-26 66h184c-12-14-26-26-26-66 0-42-14-84-66-84z" /><circle cx={182} cy={212} r={20} /><circle cx={182} cy={34} r={12} /></g>
          </svg>
        </Phone>
      ) : null}
      {f >= graph ? (
        <>
          <Svg>
            <g opacity={ramp(f, graph, graph + 14)}>
              {[2, 4, 6, 8].map((v) => <g key={v}><line x1={X(0)} x2={X(8.8)} y1={Y(v)} y2={Y(v)} stroke={pal.line} strokeWidth={2} /><text x={X(0) - 18} y={Y(v) + 11} textAnchor="end" fontFamily={sans} fontWeight={600} fontSize={32} fill={pal.muted}>{v} µs</text></g>)}
              {[1, 2, 3, 4, 5, 6, 7, 8].map((v) => <text key={v} x={X(v)} y={Y(0) + 46} textAnchor="middle" fontFamily={sans} fontWeight={600} fontSize={32} fill={pal.muted}>{v}</text>)}
              {new Array(n).fill(0).map((_, i) => <path key={i} d={`M${X(i)} ${Y(i)}H${X(i + 1)}V${Y(i + 1)}Z`} fill={pal.red} opacity={0.18 + 0.4 * hit(f, LIVE + 30 * (i + 1), 8)} />)}
              <Plot box={[X(0), Y(8.8), 88 * 8.8, 58 * 8.8]} xr={[0, 8.8]} yr={[0, 8.8]} data={[[0, 0], [Math.max(0.001, s), Math.max(0.001, s)]]} color={pal.red} width={8} />
            </g>
          </Svg>
          <Label x={X(8.8)} y={Y(0) + 74} at={graph} align="right">seconds</Label>
          <Label x={X(0)} y={104} at={graph + 4} size={36}>Clock error</Label>
          <Text x={X(0)} y={150} at={graph + 4} size={104} color={pal.red}>{n} µs</Text>
          <Label x={X(4.1)} y={104} at={meters} size={36}>Distance error</Label>
          <Text x={X(4.1)} y={150} at={meters} size={104} color={pal.red}>{fmt(n * 300)} m</Text>
        </>
      ) : null}
    </>
  );
};

/* ---------- 3. Shoebox ---------- */
const Shoebox: React.FC = () => {
  const f = useCurrentFrame();
  const pal = usePal();
  const MM = 3.2;
  const [bw, bh, d] = [300 * MM, 125 * MM, 160];
  const inside = ramp(f, cue("putting") - 4, cue("every phone") + 4, Easing.inOut(Easing.cubic));
  const back = ramp(f, cue("But they're") - 2, cue("expensive") + 6, Easing.inOut(Easing.cubic));
  const arrive = ramp(f, cue("You could") - 14, cue("You could") + 18, out3);
  const near = inside - back; // 1 = pushed against the phone
  const bx = 620 - near * 465 + (1 - arrive) * 300;
  const by = 850 - bh;
  const drain = ramp(f, cue("power hungry") - 3, end("hungry") + 6, Easing.inOut(Easing.quad));
  const tagAt = cue("expensive") - 3;
  const box = cue("size of") - 3;
  const lid = ramp(f, box, cue("shoebox") + 2, Easing.inOut(Easing.cubic));
  return (
    <>
      <Svg>
        <rect x={0} y={850} width={W} height={230} fill="#C99A6B" opacity={0.42} />
        <ellipse cx={bx + bw / 2 + 60} cy={856} rx={bw / 2 + 120} ry={20} fill={pal.ink} opacity={0.2} />
        <g transform={`translate(${bx} ${by})`} stroke={pal.ink} strokeWidth={5} strokeLinejoin="round">
          <path d={`M0 0L${d} ${-d * 0.62}H${bw + d}L${bw} 0Z`} fill="#F1EEE8" />
          <path d={`M${bw} 0L${bw + d} ${-d * 0.62}V${bh - d * 0.62}L${bw} ${bh}Z`} fill="#9B9A97" />
          <rect width={bw} height={bh} fill="#CFCDC8" />
          <rect x={34} y={34} width={bw - 68} height={bh - 68} rx={12} fill="#DEDCD7" strokeWidth={3} />
          {[[30, 30], [bw - 30, 30], [30, bh - 30], [bw - 30, bh - 30]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={12} fill="#A9A6A0" strokeWidth={3} />)}
          <rect x={bw - 410} y={96} width={330} height={bh - 192} rx={(bh - 192) / 2} fill="#8A4208" strokeWidth={4} />
          <rect x={bw - 390} y={116} width={290} height={bh - 232} rx={(bh - 232) / 2} fill="#FFB45A" opacity={0.86 + 0.14 * Math.sin(f / 5)} strokeWidth={0} />
          <rect x={bw - 360} y={138} width={210} height={22} rx={11} fill="#FFF3DC" strokeWidth={0} />
        </g>
        <Dial x={bx + 230} y={by + bh / 2} r={116} turn={tick(f / 30) / 12} />
        {drain > 0 ? <path d={`M${bx} 780C${bx - 110} 780 ${bx - 60} 700 366 700`} fill="none" stroke={pal.ink} strokeWidth={10} opacity={ramp(f, cue("power") - 4, cue("power") + 4)} /> : null}
        {f >= tagAt ? <Tag x={bx + bw + 40} y={by + 60} text="$$$" w={180} swing={12 * Math.sin((f - tagAt) / 7) * Math.exp(-(f - tagAt) / 30)} opacity={ramp(f, tagAt, tagAt + 9)} /> : null}
        {lid > 0 ? (
          <g stroke={pal.blue} fill="none" strokeWidth={6} strokeLinejoin="round" opacity={ramp(f, box, box + 8)}>
            <path pathLength={1} strokeDasharray={1} strokeDashoffset={1 - lid} d={`M${bx - 14} ${by - 8}V${by + bh + 6}H${bx + bw + 10}L${bx + bw + d + 14} ${by + bh - d * 0.62 + 6}V${by - d * 0.62 - 14}H${bx + d - 6}Z`} />
          </g>
        ) : null}
        {lid > 0 ? <path d={`M${bx} 916H${bx + bw * lid}M${bx} 900v32${lid > 0.98 ? `M${bx + bw} 900v32` : ""}`} stroke={pal.ink} strokeWidth={4} fill="none" /> : null}
      </Svg>
      <Phone x={140} y={850 - 152 * MM} w={72 * MM} h={152 * MM} screen="#FBF3E6">
        <svg width="100%" height="100%" viewBox="0 0 250 545">
          <rect x={65} y={180} width={120} height={200} rx={18} fill="none" stroke={pal.ink} strokeWidth={8} />
          <rect x={102} y={160} width={46} height={16} rx={5} fill={pal.ink} />
          <rect x={77} y={192 + 176 * 0.92 * drain} width={96} height={176 * (1 - 0.92 * drain)} rx={8} fill={drain > 0.7 ? pal.red : pal.green} />
        </svg>
      </Phone>
      <Label x={140 + 36 * MM} y={940} at={cue("You could")} align="center" width={320} color={pal.ink}>Phone</Label>
      <Label x={620 + bw / 2} y={940} at={cue("ones on") - 3} align="center" width={900} color={pal.ink}>Rubidium clock, about 30 cm, same scale</Label>
      <Text y={96} at={cue("putting") - 3} out={cue("But they're") - 4} size={84}>An atomic clock in every phone?</Text>
    </>
  );
};

/* ---------- 4 and 5. One error, four unknowns ---------- */
const TIME = end("up and time") - 27; // the word "time" itself
const ROWS = [20900, 23100, 21900, 24600];
const SLOT = [390, 770, 1150, 1530];
const NAMES = ["North", "East", "Up", "Time"];
const OneError: React.FC = () => {
  const f = useCurrentFrame();
  const pal = usePal();
  const e = 0.55 * ramp(f, cue("wrong by the") - 3, cue("same amount") + 6) + 0.45 * ramp(f, cue("running a little") - 2, cue("ahead") + 14);
  const align = ramp(f, cue("exactly the same") - 4, cue("same length") + 4, Easing.inOut(Easing.cubic));
  const fuse = ramp(f, cue("turns a messy") - 2, cue("one unknown") + 2, Easing.inOut(Easing.cubic));
  const rows = 1 - ramp(f, cue("That turns") - 2, cue("turns a messy") + 8);
  const go = ramp(f, cue("So now your") + 2, cue("four unknowns") + 2, Easing.inOut(Easing.cubic));
  const hollow = ramp(f, TIME - 4, TIME + 10);
  const nameAt = [cue("north"), cue("east"), cue("up", 0), TIME].map((v) => v - 3);
  const dock = [cue("unknowns need") + 4, cue("need four") + 14, cue("measurements") + 6, cue("fourth satellite") + 9];
  const [Y0, DY] = [262, 188];
  const L = (i: number) => ROWS[i] * 0.0405;
  const A = 176;
  const bob = (i: number) => 5 * Math.sin(f / 24 + i * 1.7);
  return (
    <>
      <Svg>
        {rows > 0 ? (
          <g opacity={rows}>
            {ROWS.map((_, i) => {
              const y = Y0 + i * DY;
              const t = ramp(f, cue("So the engineers") - 6 + i * 9, cue("something smarter") + i * 9, Easing.inOut(Easing.cubic));
              return (
                <g key={i}>
                  <line x1={300} x2={300 + L(i) * t} y1={y} y2={y} stroke={pal.blue} strokeWidth={30} />
                  <Sat x={205} y={y + bob(i)} size={170 * springAt(f, 1500 + i * 7, 18)} rot={-6} />
                </g>
              );
            })}
            {align > 0 ? [0, A].map((d) => <line key={d} x1={1335 + d} x2={1335 + d} y1={Y0 - 70} y2={Y0 - 70 + (3 * DY + 140) * align} stroke={pal.ink} strokeWidth={3} strokeDasharray="10 9" />) : null}
            <g opacity={ramp(f, cue("your phone's") - 4, cue("your phone's") + 8)}>
              <Dial x={1700} y={480} r={138} turn={0.04 + 0.14 * e + tick((f - 1600) / 30) / 60} sweep={[0.04 + tick((f - 1600) / 30) / 60, 0.04 + 0.14 * e + tick((f - 1600) / 30) / 60]} />
            </g>
          </g>
        ) : null}
        {/* the amber piece: one length, four times, then one block, then the fourth slot */}
        {go < 1 ? ROWS.map((_, i) => {
          const x = mix(mix(300 + L(i), 1335, align), 720, fuse);
          const w = mix(A * e, 480, fuse);
          const h = mix(30, 150, fuse);
          const y = mix(Y0 + i * DY, 470, fuse);
          const [cx, cy] = [mix(x + w / 2, SLOT[3], go), mix(y, 400, go)];
          const [ww, hh] = [mix(w, 250, go), mix(h, 250, go)];
          return w > 0.5 ? <rect key={i} x={cx - ww / 2} y={cy - hh / 2} width={ww} height={hh} rx={mix(mix(0, 14, fuse), 125, go)} fill={pal.amber} /> : null;
        }) : null}
        {f >= cue("four unknowns") - 10 ? SLOT.map((x, i) => {
          const s = i === 3 ? (go >= 1 ? 1 : 0) : springAt(f, cue("four unknowns") - 4 + i * 5, 18, 120);
          const full = ramp(f, dock[i], dock[i] + 8);
          const col = i === 3 ? pal.amber : pal.ink;
          const from = i === 3 ? cue("And that's") - 4 : dock[i] - 34;
          const near = i === 3 ? 0.5 * ramp(f, from, from + 18, out3) + 0.5 * ramp(f, dock[3] - 14, dock[3], Easing.inOut(Easing.quad)) : ramp(f, from, dock[i], Easing.inOut(Easing.cubic));
          return s > 0 ? (
            <g key={i}>
              <circle cx={x} cy={400} r={125 * s} fill={col} fillOpacity={i === 3 ? mix(1, 0.12, hollow) : 0.05} stroke={col} strokeOpacity={i === 3 ? hollow : 1} strokeWidth={5} strokeDasharray="16 13" strokeDashoffset={-f * 0.4} opacity={1 - full} />
              <circle cx={x} cy={400} r={125} fill={i === 3 ? pal.amber : pal.blue} fillOpacity={0.14} stroke={i === 3 ? pal.amber : pal.blue} strokeWidth={9} opacity={full} />
              {f >= dock[i] && f < dock[i] + 26 ? <circle cx={x} cy={400} r={125 + (f - dock[i]) * 2.6} fill="none" stroke={i === 3 ? pal.amber : pal.blue} strokeWidth={5} opacity={1 - (f - dock[i]) / 26} /> : null}
              {near > 0 ? <Sat x={x + (1 - near) * (i - 1.5) * 90} y={mix(-90, 400, near) + (near >= 1 ? 3 * Math.sin((f - dock[i]) / 20) : 0)} size={196} rot={(1 - near) * (i - 1.5) * 16} /> : null}
              <g opacity={ramp(f, nameAt[i], nameAt[i] + 12)} stroke={col} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round">
                {i === 0 ? <path d={`M${x} 850V730M${x - 26} 760L${x} 730L${x + 26} 760M${x - 60} 850H${x + 60}M${x - 34} 880H${x + 34}`} strokeWidth={6} /> : null}
                {i === 1 ? <path d={`M${x - 65} 800H${x + 65}M${x + 35} 774L${x + 65} 800L${x + 35} 826M${x - 65} 770V830`} strokeWidth={6} /> : null}
                {i === 2 ? <path d={`M${x} 836V730M${x - 26} 760L${x} 730L${x + 26} 760M${x - 80} 880Q${x} 836 ${x + 80} 880`} strokeWidth={6} /> : null}
              </g>
              {i === 3 ? <g opacity={ramp(f, nameAt[3], nameAt[3] + 12)}><Dial x={x} y={803} r={72} turn={tick(f / 30) / 12} /></g> : null}
            </g>
          ) : null;
        }) : null}
      </Svg>
      {rows > 0 ? (
        <AbsoluteFill style={{ opacity: rows }}>
          {ROWS.map((r, i) => <Label key={i} x={306} y={Y0 + i * DY - 66} at={cue("something smarter") + i * 9}>{fmt(r)} km</Label>)}
          <Label x={1700} y={644} at={cue("your phone's") - 3} align="center" width={330} color={pal.ink}>Phone clock</Label>
          <Label x={1700} y={694} at={cue("ahead") - 3} align="center" width={330} color={pal.amber}>running ahead</Label>
        </AbsoluteFill>
      ) : null}
      {f >= cue("one unknown") - 4 && f < cue("four unknowns") + 40 ? <Text x={mix(960, SLOT[3], go)} y={mix(400, 330, go)} at={cue("unknown number") - 3} out={TIME - 6} size={130} align="center" width={300} color={pal.panel}>?</Text> : null}
      {fuse > 0 && go < 1 ? <Label x={960} y={574} at={cue("messy error") + 22} out={cue("So now your")} size={44} align="center" width={600} color={pal.amber}>Clock error</Label> : null}
      {f >= cue("four unknowns") - 6 ? SLOT.map((x, i) => <Text key={i} x={x} y={572} at={nameAt[i]} size={92} align="center" width={360} color={i === 3 ? pal.amber : pal.ink}>{NAMES[i]}</Text>) : null}
    </>
  );
};

/* ---------- 7. Time as a bonus ---------- */
const BEAT0 = 2970;
const beats = (f: number) => (f - BEAT0) / 30;
const Bonus: React.FC = () => {
  const f = useCurrentFrame();
  const pal = usePal();
  const quartz = cue("A cheap piece") - 6;
  const small = ramp(f, quartz, quartz + 26, Easing.inOut(Easing.cubic));
  const city = cue("Power grids") - 10;
  const pos = cue("position", 0) - 3;
  const tm = cue("time as a") - 3;
  const dialIn = ramp(f, tm - 14, tm + 4, Easing.inOut(Easing.cubic));
  const dotIn = ramp(f, pos - 14, pos + 4, Easing.inOut(Easing.cubic));
  const synced = ramp(f, cue("borrows") - 3, cue("accuracy") + 4, Easing.inOut(Easing.cubic));
  const leave = ramp(f, city, city + 12, (t) => t);
  // tick tracks: x of every beat, scrolling left; quartz ticks wander until it borrows the satellite's
  const [T0, T1] = [640, 1800];
  const xs = new Array(12).fill(0).map((_, i) => i);
  const track = (i: number, off: number) => 700 + ((((i * 120 - f * 2 + off) % 1440) + 1440) % 1440);
  const wander = [38, -44, 52, -30, 60, -52, 34, 48, -58, 40, -36, 55];
  return (
    <AbsoluteFill style={{ opacity: 1 - leave }}>
      <Phone x={mix(735, 150, small)} y={mix(100, 560, small)} w={450} h={880} style={{ scale: `${mix(1, 0.42, small)}`, transformOrigin: "0 0" }}>
        <svg width="100%" height="100%" viewBox="0 0 421 851" preserveAspectRatio="none">
          <CityMap w={421} h={851} cx={210} cy={560} x={f * 0.02} y={0} scale={1.9} />
          <rect width={421} height={330} fill={pal.panel} />
          {f >= quartz ? <><Dial x={211} y={186} r={112} turn={tick(beats(f)) / 12} /><circle cx={211} cy={561} r={29} fill="#fff" /><circle cx={211} cy={561} r={22} fill="#1673FF" /></> : null}
        </svg>
      </Phone>
      {f < quartz ? (
        <AbsoluteFill>
          <BlueDot x={mix(300, 960, dotIn)} y={mix(540, 675, dotIn)} r={mix(46, 22, dotIn)} at={2956} pulse={[pos + 4, pos + 34, pos + 64]} />
          <Svg><Dial x={mix(1620, 960, dialIn)} y={mix(540, 300, dialIn)} r={mix(150, 112, dialIn)} turn={tick(beats(f)) / 12} /></Svg>
        </AbsoluteFill>
      ) : null}
      <Text x={640} y={600} at={pos} out={quartz} size={104} align="right">Position</Text>
      <Text x={1280} y={228} at={tm} out={quartz} size={104}>Time</Text>
      {small > 0.4 ? (
        <>
          <Svg>
            <g opacity={ramp(small, 0.4, 1)}>
              <Sat x={330} y={290 + 8 * Math.sin(f / 25)} size={320} rot={-5} />
              {[330, 720].map((y, r) => (
                <g key={y}>
                  <line x1={T0} x2={T1} y1={y} y2={y} stroke={pal.ink} strokeWidth={4} />
                  {xs.map((i) => {
                    const x = track(i, r ? wander[i] * (1 - synced) : 0);
                    const o = clamp01((x - T0) / 60) * clamp01((T1 - x) / 60);
                    return o > 0 ? <line key={i} x1={x} x2={x} y1={y - 62} y2={y} stroke={r ? mixInk(synced, pal.amber, pal.blue) : pal.blue} strokeWidth={9} strokeLinecap="round" opacity={o} /> : null;
                  })}
                </g>
              ))}
              {xs.map((i) => { const x = track(i, 0); const o = clamp01((x - T0) / 60) * clamp01((T1 - x) / 60) * synced; return o > 0 ? <line key={i} x1={x} x2={x} y1={346} y2={346 + 296 * synced} stroke={pal.blue} strokeWidth={3} strokeDasharray="5 11" opacity={o * 0.8} /> : null; })}
            </g>
          </Svg>
          <Label x={T0} y={196} at={cue("atomic clocks overhead") - 40} color={pal.ink} size={38}>Atomic clock overhead</Label>
          <Label x={T0} y={746} at={quartz + 16} color={pal.ink} size={38}>Quartz in your phone</Label>
        </>
      ) : null}
    </AbsoluteFill>
  );
};
const mixInk = (t: number, a: string, b: string) => (t > 0.85 ? b : a);

const Grid: React.FC = () => {
  const f = useCurrentFrame();
  const pal = usePal();
  const G = 880;
  const XS = [370, 960, 1530];
  const at = [cue("grids") - 2, cue("networks") - 2, cue("banks") - 1];
  const off = [11, -9, 17].map((o, i) => o * (1 - ramp(f, at[i], at[i] + 9, Easing.inOut(Easing.cubic)))); // frames out of step
  const wrong = [0.21, -0.17, 0.33].map((o, i) => o * (1 - ramp(f, at[i], at[i] + 11, Easing.inOut(Easing.cubic))));
  const b = off.map((o) => beats(f + o));
  const since = (t: number) => (t - Math.floor(t)) * 30; // frames since the last beat
  const flash = b.map((t) => Math.exp(-since(t) / 7));
  const sky = since(beats(f));
  const where = ramp(f, cue("find out where") - 3, cue("find out where") + 10) * (1 - ramp(f, end("they are") - 6, end("they are") + 8));
  const read = cue("what time it is") - 3;
  const secs = 7 + Math.floor(beats(f)) - Math.floor(beats(read));
  const wires = [0, 1].flatMap((k) => [-1, 1].map((s) => { const [v, a] = PYLON_ARMS[k]; return [s * a * 400, G - v * 400 + 18]; }));
  return (
    <>
      <Svg>
        <rect x={0} y={G} width={W} height={200} fill="#B4C5D5" />
        <line x1={0} x2={W} y1={G} y2={G} stroke={pal.ink} strokeWidth={5} />
        {[0, 1, 2].map((i) => { const r = sky * 9 + i * 34; return <path key={i} d={`M${960 - r * 0.72} ${190 + r * 0.7}A${r} ${r} 0 0 0 ${960 + r * 0.72} ${190 + r * 0.7}`} fill="none" stroke={pal.blue} strokeWidth={5} opacity={0.75 * (1 - sky / 30)} />; })}
        <Sat x={960} y={140 + 6 * Math.sin(f / 28)} size={270} />
        {/* power: two pylons, a pulse runs down the wires on every beat */}
        {wires.map(([dx, y], i) => <path key={i} d={`M-20 ${y + 26}Q${(130 + dx) / 2} ${y + 42} ${190 + dx * 0.8} ${y}Q${370} ${y + 60} ${530 + dx * 0.8} ${y}`} fill="none" stroke={pal.ink} strokeWidth={3} />)}
        {wires.map(([dx, y], i) => <path key={i} d={`M${190 + dx * 0.8} ${y}Q${370} ${y + 60} ${530 + dx * 0.8} ${y}`} fill="none" stroke={pal.glow} strokeWidth={9} opacity={flash[0]} strokeLinecap="round" />)}
        <Pylon x={190} y={G} h={400} /><Pylon x={530} y={G} h={400} />
        <Mast x={XS[1]} y={G} h={330} />
        {[1, 2, 3].map((k) => { const r = 60 + k * 34 + since(b[1]) * 1.4; return [-1, 1].map((s) => <path key={`${k}${s}`} d={`M${960 + s * r * 0.86} ${573 - r * 0.5}A${r} ${r} 0 0 ${s > 0 ? 1 : 0} ${960 + s * r * 0.86} ${573 + r * 0.5}`} fill="none" stroke={pal.blue} strokeWidth={6} opacity={flash[1] * (1.1 - k * 0.25)} />); })}
        <Bank x={XS[2]} y={G} w={440} glow={flash[2]} />
        {XS.map((x, i) => {
          const [dx, dy] = [[360, 400], [1190, 370], [1530, 360]][i];
          const ok = ramp(f, at[i] + 6, at[i] + 14);
          return (
            <g key={x}>
              <Dial x={dx} y={dy} r={88} turn={tick(b[i]) / 12 + wrong[i]} />
              <circle cx={dx} cy={dy} r={102} fill="none" stroke={pal.blue} strokeWidth={7} opacity={ok} />
              {f >= at[i] + 7 && f < at[i] + 32 ? <circle cx={dx} cy={dy} r={102 + (f - at[i] - 7) * 2} fill="none" stroke={pal.blue} strokeWidth={4} opacity={1 - (f - at[i] - 7) / 25} /> : null}
            </g>
          );
        })}
      </Svg>
      {["Power grids", "Phone networks", "Banks"].map((t, i) => <Label key={t} x={XS[i] - (i ? 0 : 10)} y={918} at={[cue("Power"), cue("phone networks"), cue("banks")][i] - 3} align="center" width={460} size={44} color={pal.ink}>{t}</Label>)}
      {where > 0 ? <AbsoluteFill style={{ opacity: where }}>{XS.map((x) => <BlueDot key={x} x={x - (x < 500 ? 10 : 0)} y={G - 46} r={24} at={cue("find out where") - 3} />)}</AbsoluteFill> : null}
      {f >= read ? <Text x={1810} y={84} at={read} size={128} align="right" color={pal.blue}>10:42:{String(secs).padStart(2, "0")}</Text> : null}
    </>
  );
};

/* ---------- 8. Orbit and ground part ---------- */
const Part: React.FC = () => {
  const f = useCurrentFrame();
  const pal = usePal();
  const t0 = cue("But all of") - 4;
  const slip = cue("they don't") - 3;
  const turn = Math.max(0, f - t0) / 150;
  const ahead = f < slip ? 0 : 0.2 * ramp(f, slip, slip + 26, Easing.inOut(Easing.quad)) + 0.0012 * Math.max(0, f - slip - 20);
  const cam: Cam = { yaw: -20 + (f - 3475) * 0.03, pitch: 38, scale: 980 / 6371, cx: 960, cy: 1500 };
  const drift = (f - 3475) * 0.12;
  const [ox, oy] = [1270, 280];
  const [gx, gy] = [620, 700];
  const agree = ramp(f, cue("agree with") - 3, cue("clocks on") + 4) * (1 - ramp(f, slip, slip + 10));
  return (
    <>
      <Svg>
        <circle cx={960} cy={1500} r={1012} fill="#4FA3FF" opacity={0.16} />
        <circle cx={960} cy={1500} r={996} fill="#86C5FF" opacity={0.3} />
        <Globe cam={cam} pal={pal} sea="#1D57A8" land="#3A7566" />
        <line x1={gx} y1={gy} x2={ox} y2={oy} stroke={pal.ink} strokeWidth={5} strokeDasharray="4 16" strokeLinecap="round" opacity={0.9 * agree} />
        <Sat x={1652 + drift} y={250} size={330} rot={8} />
        <Dial x={ox} y={oy} r={178 * springAt(f, 3470, 18)} turn={turn + ahead} sweep={[turn, turn + ahead]} />
        <Dial x={gx} y={gy} r={178 * springAt(f, 3473, 18)} turn={turn} />
        {f >= slip ? <circle cx={ox} cy={oy} r={194} fill="none" stroke={pal.amber} strokeWidth={6} opacity={ramp(f, slip, slip + 12)} /> : null}
      </Svg>
      <Label x={ox - 220} y={oy - 26} at={cue("clocks in orbit") - 3} size={44} align="right" color={pal.ink}>In orbit</Label>
      <Label x={gx + 220} y={gy - 26} at={cue("clocks on the ground") - 3} size={44} color={pal.ink}>On the ground</Label>
      <Label x={ox - 220} y={oy + 36} at={slip + 4} size={34} align="right" color={pal.amber}>Running ahead (exaggerated)</Label>
    </>
  );
};

export const Ch3: React.FC = () => (
  <>
    <Scene from={0} to={757} pal={STUDIO} backdrop={null}><Rubidium /></Scene>
    <Scene from={757} to={1225} pal={STUDIO}><Quartz /></Scene>
    <Scene from={1225} to={1508} pal={STUDIO}><Shoebox /></Scene>
    <Scene from={1508} to={2326} pal={PAPER} backdrop="paper"><OneError /></Scene>
    <Scene from={2326} to={2958} pal={PAPER} backdrop="paper"><Meet /></Scene>
    <Scene from={2958} to={3222} pal={SLATE}><Bonus /></Scene>
    <Scene from={3216} to={3478} pal={SLATE}><Grid /></Scene>
    <Scene from={3478} to={99999} pal={ORBIT} backdrop="stars"><Part /></Scene>
  </>
);
