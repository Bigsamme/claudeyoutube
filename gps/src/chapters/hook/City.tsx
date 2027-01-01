import React from "react";
import { random, useCurrentFrame } from "remotion";
import { clamp01 } from "../../../../templates/remotion/math";
import { serif, sans, useInOut } from "../../kit/ui";

/**
 * The film's opening and closing street map. Same street grid as the kit's CityMap, but made for long zooms: every level of detail
 * fades in and out with scale (nothing pops from 30 px per metre to 0.03), the city has an edge, and cars move.
 * World units are metres. YOU is the true position, on the pavement of a side street.
 */
export type CityCam = { x: number; y: number; scale: number; cx?: number; cy?: number; rot?: number };
export const YOU: [number, number] = [102.5, 48];
export const toScreen = (c: CityCam, x: number, y: number): [number, number] => {
  const a = ((c.rot ?? 0) * Math.PI) / 180;
  const [dx, dy] = [(x - c.x) * c.scale, (y - c.y) * c.scale];
  return [(c.cx ?? 960) + dx * Math.cos(a) - dy * Math.sin(a), (c.cy ?? 540) + dx * Math.sin(a) + dy * Math.cos(a)];
};

const B = 110;
const road = (i: number) => (i % 20 === 0 ? 26 : i % 4 === 0 ? 18 : 11);
const memo = new Map<string, number>();
const rand = (k: string) => {
  let v = memo.get(k);
  if (v === undefined) memo.set(k, (v = random(k)));
  return v;
};
/** 0 at scale a, 1 at scale b, even on a log axis. */
const lod = (s: number, a: number, b: number) => clamp01(Math.log(s / a) / Math.log(b / a));
const riverY = (u: number) => 2300 + 900 * Math.sin(u / 3100) + 420 * Math.sin(u / 1170);
export const cityEdge = (a: number) => 7300 * (1 + 0.09 * Math.sin(3 * a + 1) + 0.06 * Math.sin(5 * a) + 0.025 * Math.sin(11 * a + 2));
const ROOFS = ["#C9D4DC", "#D5D2C8", "#BFCCD8"];
const CARS = ["#D2493A", "#2F6FB5", "#8A99A8", "#3C4855", "#E0A436"];

export const City: React.FC<{ cam: CityCam; w?: number; h?: number; cars?: boolean }> = ({ cam, w = 1920, h = 1080, cars = true }) => {
  const frame = useCurrentFrame();
  const id = React.useId();
  const { x, y, scale: s, cx = w / 2, cy = h / 2, rot = 0 } = cam;
  const X = (v: number) => cx + (v - x) * s;
  const Y = (v: number) => cy + (v - y) * s;
  const f1 = (v: number) => v.toFixed(1);
  const rect = (a: number, b: number, c: number, d: number) => `M${f1(X(a))} ${f1(Y(b))}h${f1(c * s)}v${f1(d * s)}h${f1(-c * s)}z`;
  const disc = (a: number, b: number, r: number) => `M${f1(X(a) - r * s)} ${f1(Y(b))}a${f1(r * s)} ${f1(r * s)} 0 1 0 ${f1(2 * r * s)} 0a${f1(r * s)} ${f1(r * s)} 0 1 0 ${f1(-2 * r * s)} 0`;

  // what the (possibly turned) frame can see
  const t = (-rot * Math.PI) / 180;
  const cor = [[0, 0], [w, 0], [0, h], [w, h]].map(([a, b]) => [x + ((a - cx) * Math.cos(t) - (b - cy) * Math.sin(t)) / s, y + ((a - cx) * Math.sin(t) + (b - cy) * Math.cos(t)) / s]);
  const [x0, x1] = [Math.min(...cor.map((c) => c[0])), Math.max(...cor.map((c) => c[0]))];
  const [y0, y1] = [Math.min(...cor.map((c) => c[1])), Math.max(...cor.map((c) => c[1]))];
  const span = (a: number, b: number, step = 1) => {
    const [p, q] = [Math.floor(a / B / step) - 1, Math.floor(b / B / step) + 1];
    return new Array(q - p + 1).fill(0).map((_, i) => (p + i) * step);
  };

  const k = { build: lod(s, 0.42, 0.8), minor: lod(s, 0.1, 0.3), parks: lod(s, 0.13, 0.3), mid: lod(s, 0.022, 0.05), life: lod(s, 1, 2), fine: lod(s, 3, 5) };
  const edge = s < 0.3;

  const lots: string[] = [];
  const shade: string[] = [];
  const roofs: string[][] = [[], [], []];
  const inner: string[] = [];
  const parks: string[] = [];
  if (k.minor > 0) for (const i of span(x0, x1)) for (const j of span(y0, y1)) {
    const key = `${i},${j}`;
    const [a, b] = [i * B + road(i) / 2 + 4, j * B + road(j) / 2 + 4];
    const [bw, bh] = [B - (road(i) + road(i + 1)) / 2 - 8, B - (road(j) + road(j + 1)) / 2 - 8];
    if (rand(`pk${key}`) < 0.1) { parks.push(rect(a, b, bw, bh)); continue; }
    if (k.build <= 0) continue;
    lots.push(rect(a, b, bw, bh));
    const n = 2 + Math.floor(rand(`n${key}`) * 2);
    for (let q = 0; q < n * 2; q++) {
      const g = 3 + 5 * rand(`g${key}${q}`);
      const [cw, ch] = [bw / n, bh / 2];
      const [p, r, c, d] = [a + (q % n) * cw + g / 2, b + Math.floor(q / n) * ch + g / 2, cw - g, ch - g];
      if (s > 1) shade.push(rect(p + 1.8, r + 2.2, c, d));
      roofs[Math.floor(rand(`c${key}${q}`) * 3)].push(rect(p, r, c, d));
      if (k.fine > 0) {
        inner.push(rect(p + 1.2, r + 1.2, c - 2.4, d - 2.4));
        const u = rand(`u${key}${q}`);
        inner.push(rect(p + 4 + u * (c - 14), r + 5 + rand(`v${key}${q}`) * (d - 15), 4 + 3 * u, 4));
      }
    }
  }
  const bigParks = span(x0, x1, 4).flatMap((i) => span(y0, y1, 4).map((j) => (rand(`big${i},${j}`) < 0.07 && !(i === 0 && j === 0) ? rect(i * B + road(i) / 2 + 3, j * B + road(j) / 2 + 3, 4 * B - (road(i) + road(i + 4)) / 2 - 6, 4 * B - (road(j) + road(j + 4)) / 2 - 6) : ""))).join("");
  const lines = (want: (i: number) => boolean, step: number, inCity: boolean) => ({
    v: span(x0, x1, step).filter(want).map((i) => ({ i, d: `M${f1(X(i * B))} ${f1(Y(inCity ? Math.max(y0, -9000) : y0))}V${f1(Y(inCity ? Math.min(y1, 9000) : y1))}` })),
    h: span(y0, y1, step).filter(want).map((i) => ({ i, d: `M${f1(X(inCity ? Math.max(x0, -9000) : x0))} ${f1(Y(i * B))}H${f1(X(inCity ? Math.min(x1, 9000) : x1))}` })),
  });
  const join = (l: { v: { d: string }[]; h: { d: string }[] }) => [...l.v, ...l.h].map((q) => q.d).join("");
  const minor = k.minor > 0 ? join(lines((i) => i % 4 !== 0, 1, true)) : "";
  const mid = join(lines((i) => i % 20 !== 0, 4, true));
  const major = join(lines(() => true, 20, false));

  const zebra: string[] = [];
  const trees: string[] = [];
  const treeShade: string[] = [];
  const carBody: string[][] = CARS.map(() => []);
  const glass: string[] = [];
  if (k.fine > 0) for (const i of span(x0, x1)) for (const j of span(y0, y1)) {
    const [p, q, a, b] = [i * B, j * B, road(i) / 2, road(j) / 2];
    zebra.push(`M${f1(X(p - a + 0.5))} ${f1(Y(q - b - 3))}H${f1(X(p + a))}M${f1(X(p - a + 0.5))} ${f1(Y(q + b + 3))}H${f1(X(p + a))}M${f1(X(p - a - 3))} ${f1(Y(q - b + 0.5))}V${f1(Y(q + b))}M${f1(X(p + a + 3))} ${f1(Y(q - b + 0.5))}V${f1(Y(q + b))}`);
  }
  if (k.life > 0) for (const vert of [true, false]) for (const i of vert ? span(x0, x1) : span(y0, y1)) {
    const [lo, hi] = vert ? [y0, y1] : [x0, x1];
    const at = (along: number, across: number): [number, number] => (vert ? [across, along] : [along, across]);
    if (s > 1.5) for (const side of [-1, 1]) for (let n = Math.floor(lo / 13) - 1; n * 13 < hi + 13; n++) {
      const key = `tr${vert}${i},${side},${n}`;
      const m = (((n * 13) % B) + B) % B;
      if (rand(key) < 0.42 || m < 24 || m > B - 24) continue;
      const [a, b] = at(n * 13, i * B + side * (road(i) / 2 + 2));
      if (Math.hypot(a - YOU[0], b - YOU[1]) < 14) continue;
      const r = 2 + 1.3 * rand(`r${key}`);
      trees.push(disc(a, b, r));
      treeShade.push(disc(a + 1, b + 1.3, r));
    }
    if (cars) for (const dir of [-1, 1]) {
      const v = (0.2 + 0.12 * rand(`cv${vert}${i}${dir}`)) * dir;
      const gap = 62;
      const off = v * frame + 40 * rand(`co${vert}${i}${dir}`);
      for (let n = Math.floor((lo - off) / gap) - 1; n * gap + off < hi + 20; n++) {
        const key = `car${vert}${i}${dir}${n}`;
        if (rand(key) < 0.35) continue;
        const along = n * gap + off + 18 * rand(`j${key}`);
        const lane = i * B + (vert ? -dir : dir) * road(i) * 0.23;
        const [L, WW] = [4.5, 1.9];
        const [a, b] = at(along, lane);
        carBody[Math.floor(rand(`k${key}`) * CARS.length)].push(vert ? rect(a - WW / 2, b - L / 2, WW, L) : rect(a - L / 2, b - WW / 2, L, WW));
        const g = 0.55 * dir;
        glass.push(vert ? rect(a - 0.7, b + g - 0.4, 1.4, 0.8) + rect(a - 0.65, b - g * 2.4 - 0.25, 1.3, 0.5) : rect(a + g - 0.4, b - 0.7, 0.8, 1.4) + rect(a - g * 2.4 - 0.25, b - 0.65, 0.5, 1.3));
      }
    }
  }

  const river = new Array(121).fill(0).map((_, i) => {
    const u = x0 - 600 + (i / 120) * (x1 - x0 + 1200);
    return `${f1(X(u))} ${f1(Y(riverY(u)))}`;
  }).join(" ");
  const blob = edge ? new Array(180).fill(0).map((_, i) => {
    const a = (i / 180) * Math.PI * 2;
    return `${f1(X(Math.cos(a) * cityEdge(a)))} ${f1(Y(Math.sin(a) * cityEdge(a)))}`;
  }).join(" ") : "";
  const fields = ["", "", ""];
  if (edge) for (let i = Math.floor(x0 / 900); i * 900 < x1; i++) for (let j = Math.floor(y0 / 700); j * 700 < y1; j++) fields[Math.floor(rand(`f${i},${j}`) * 3)] += rect(i * 900 + (j % 2) * 300, j * 700, 860, 660);

  return (
    <g transform={rot ? `rotate(${rot} ${cx} ${cy})` : undefined}>
      <defs>{edge ? <clipPath id={id}><polygon points={blob} /></clipPath> : null}</defs>
      <rect x={-w} y={-h} width={3 * w} height={3 * h} fill={edge ? "#D3E2C4" : "#DEE6EB"} />
      {edge ? <g opacity={0.75}><path d={fields[0]} fill="#C6DAB2" /><path d={fields[1]} fill="#E2E5BD" /></g> : null}
      <g clipPath={edge ? `url(#${id})` : undefined}>
        {edge ? <rect x={-w} y={-h} width={3 * w} height={3 * h} fill="#DEE6EB" /> : null}
        {k.build > 0 ? (
          <g opacity={k.build}>
            <path d={lots.join("")} fill="#E8EDEE" />
            {shade.length ? <path d={shade.join("")} fill="#8FA2B4" opacity={0.4} /> : null}
            {roofs.map((r, i) => <path key={i} d={r.join("")} fill={ROOFS[i]} />)}
            {inner.length ? <path d={inner.join("")} fill="none" stroke="#fff" strokeOpacity={0.55 * k.fine} strokeWidth={Math.min(3, 0.35 * s)} /> : null}
          </g>
        ) : null}
        {parks.length ? <path d={parks.join("")} fill="#B9DDB6" opacity={k.parks} /> : null}
        {minor ? <path d={minor} stroke="#fff" strokeWidth={Math.max(1.2, 11 * s)} opacity={k.minor} /> : null}
        <path d={bigParks} fill="#B4DAB2" />
        <path d={mid} stroke="#fff" strokeWidth={Math.max(1.8, 18 * s)} opacity={k.mid} />
      </g>
      <polyline points={river} fill="none" stroke="#8FC3E8" strokeWidth={Math.max(5, 420 * s)} strokeLinejoin="round" />
      <path d={major} stroke="#fff" strokeWidth={Math.max(3, 26 * s)} />
      <line x1={X(-66000)} y1={Y(-23200)} x2={X(66000)} y2={Y(19400)} stroke="#F2C768" strokeWidth={Math.max(5, 34 * s)} />
      {k.fine > 0 ? <path d={zebra.join("")} stroke="#CBD5DD" strokeWidth={2.6 * s} strokeDasharray={`${0.6 * s} ${0.7 * s}`} opacity={k.fine} /> : null}
      {k.life > 0 ? (
        <g opacity={k.life}>
          {carBody.map((d, i) => <path key={i} d={d.join("")} fill={CARS[i]} stroke={CARS[i]} strokeWidth={0.35 * s} strokeLinejoin="round" />)}
          <path d={glass.join("")} fill="#1C2C3D" opacity={0.75} />
          <path d={treeShade.join("")} fill="#6F8798" opacity={0.35} />
          <path d={trees.join("")} fill="#7DBB80" stroke="#63A56B" strokeWidth={0.25 * s} />
        </g>
      ) : null}
    </g>
  );
};

/** White map card, the way a map app shows words over streets: always readable whatever is underneath. x, y: left/centre and top. */
export const MapCard: React.FC<{ x: number; y: number; w: number; h: number; at: number; out?: number; center?: boolean; children?: React.ReactNode }> = ({ x, y, w, h, at, out, center, children }) => (
  <div style={{ position: "absolute", left: center ? x - w / 2 : x, top: y, width: w, height: h, borderRadius: 34, background: "#FBFDFF", boxShadow: "0 18px 46px rgba(20,38,60,0.26)", ...useInOut(at, out) }}>{children}</div>
);
export const cardType = {
  big: { fontFamily: serif, letterSpacing: "-0.015em", lineHeight: 1, fontVariantNumeric: "tabular-nums", color: "#14263C" } as React.CSSProperties,
  small: { fontFamily: sans, fontWeight: 600, lineHeight: 1.25, fontVariantNumeric: "tabular-nums", color: "#4C6078" } as React.CSSProperties,
};
