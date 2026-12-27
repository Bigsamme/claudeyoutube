import React, { useMemo } from "react";
import { AbsoluteFill, Freeze, Easing, getStaticFiles, random, useCurrentFrame } from "remotion";
import { sans } from "../../../../templates/remotion/fonts";
import { Plate } from "../../../../templates/remotion/Film";
import { clamp01, mix, ramp, springAt, TAU } from "../../../../templates/remotion/math";

export type V2 = [number, number];
export const n1 = (v: number) => Math.round(v * 10) / 10;
export const pathOf = (p: V2[], close = false) => (p.length ? "M" + p.map(([x, y]) => `${n1(x)} ${n1(y)}`).join("L") + (close ? "Z" : "") : "");
export const comma = (v: number) => Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
/** Smooth 1D wobble from three sines, about -1..1. */
export const wob = (x: number, s: number) => 0.5 * Math.sin(x * 1.0 + s * 1.7) + 0.3 * Math.sin(x * 2.3 + s * 4.1) + 0.2 * Math.sin(x * 4.9 + s * 9.2);
export const hexMix = (a: string, b: string, t: number) => "#" + [1, 3, 5].map((i) => Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), clamp01(t))).toString(16).padStart(2, "0")).join("");

export const Full: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", left: 0, top: 0, ...style }}>{children}</svg>;

/** SVG camera: world point (cx, cy) at screen centre, zoom z. */
export const Cam: React.FC<{ cx: number; cy: number; z: number; rot?: number; children: React.ReactNode }> = ({ cx, cy, z, rot = 0, children }) => <g transform={`translate(960 540) rotate(${rot}) scale(${z}) translate(${-cx} ${-cy})`}>{children}</g>;

/** Solid label that pops in on its word. x is the centre, or the left/right edge with align. */
export const Chip: React.FC<{ x: number; y: number; at: number; out?: number; size?: number; bg?: string; color?: string; border?: string; align?: "center" | "left" | "right"; rot?: number; children: React.ReactNode }> = ({ x, y, at, out, size = 44, bg = "rgba(18,8,12,0.88)", color = "#FFFFFF", border, align = "center", rot = 0, children }) => {
  const f = useCurrentFrame();
  if (f < at - 4 || (out !== undefined && f > out + 6)) return null;
  const s = springAt(f, at - 4, 15, 190), o = Math.min(1, s * 1.7) * (out === undefined ? 1 : 1 - ramp(f, out, out + 6));
  const tx = align === "center" ? "-50%" : align === "right" ? "-100%" : "0%";
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(${tx}, -50%) scale(${0.72 + 0.28 * s}) rotate(${rot}deg)`, transformOrigin: align === "center" ? "50% 50%" : align === "right" ? "100% 50%" : "0% 50%", opacity: o, padding: `${size * 0.26}px ${size * 0.6}px`, borderRadius: size * 0.36, background: bg, color, border: border ? `${Math.max(3, size * 0.07)}px solid ${border}` : undefined, boxShadow: "0 10px 34px rgba(0,0,0,0.35)", fontFamily: sans, fontWeight: 600, fontSize: size, lineHeight: 1.1, letterSpacing: "0.03em", whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>{children}</div>;
};

/** One picture from frame a to b. It enters over the previous one (which must stay until a + 14). */
export const Shot: React.FC<{ a: number; b: number; enter?: "cut" | "fade" | "iris" | "left" | "right" | "up" | "down" | "zoom"; x?: number; y?: number; dur?: number; children: React.ReactNode }> = ({ a, b, enter = "cut", x = 960, y = 540, dur = 14, children }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  const t = ramp(f, a, a + dur, Easing.inOut(Easing.cubic)), q = (1 - t) * 100;
  const style: React.CSSProperties = t >= 1 || enter === "cut" ? {} : enter === "iris" ? { clipPath: `circle(${t * 1250}px at ${x}px ${y}px)` }
    : enter === "fade" ? { opacity: t } : enter === "zoom" ? { opacity: clamp01(t * 1.6), transform: `scale(${1.35 - 0.35 * t})`, transformOrigin: `${x}px ${y}px` }
    : { clipPath: enter === "left" ? `inset(0 0 0 ${q}%)` : enter === "right" ? `inset(0 ${q}% 0 0)` : enter === "up" ? `inset(${q}% 0 0 0)` : `inset(0 0 ${q}% 0)` };
  return <AbsoluteFill style={{ overflow: "hidden", ...style }}>{children}</AbsoluteFill>;
};

export const hasPlate = (name: string) => getStaticFiles().some((q) => q.name === `plates/${name}.mp4`);
/** Blender clip that holds its last (and first) frame instead of running out. start: scene frame at which plate frame `offset` shows. alt: stand-in until it is rendered; gets the plate frame. */
export const Clip: React.FC<{ name: string; frames: number; start?: number; offset?: number; rate?: number; style?: React.CSSProperties; alt: (p: number) => React.ReactNode }> = ({ name, frames, start = 0, offset = 0, rate = 1, style, alt }) => {
  const f = useCurrentFrame();
  const p = Math.max(0, Math.min(frames - 2, offset + (f - start) * rate));
  if (!hasPlate(name)) return <AbsoluteFill style={style}>{alt(p)}</AbsoluteFill>;
  return <Freeze frame={Math.round(p)}><Plate name={name} style={style} /></Freeze>;
};

// ---------- World map, hand-simplified coasts [lon, lat] ----------
const L = (s: string) => s.split(" ").map((q) => q.split(",").map(Number) as V2);
export const LAND = {
  africa: L("-17,15 -17,21 -13,28 -9,32 -6,36 3,37 10,37 11,34 15,32 20,31 23,33 30,31 34,28 37,21 39,15 43,11.5 51,12 48,5 42,-2 39,-7 41,-15 35,-20 35,-24 32,-28 27,-34 20,-35 18,-32 15,-27 12,-17 13,-9 9,-1 9,4 4,6 -2,5 -8,4 -13,8"),
  madagascar: L("49,-12 50,-16 47,-25 44,-24 44,-17"),
  eurasia: L("-9,37 -9,43 -2,43.5 -1,46 -4,48 2,51 8,54 8,57 11,56 12,54 20,55 24,59 30,60 22,60 22,63 25,65.5 20,63.5 17,61 18,59 14,55.5 10,59 5,59 5,62 14,68 25,71 40,67 44,68 55,68 68,69 73,72 80,73 104,77 113,74 130,71 140,73 160,70 180,69 190,66 180,63 170,60 163,57 157,51 156,57 163,62 155,59 143,59 135,54 141,52 140,48 132,43 128,40 129,36 126,35 125,39 121,39 118,38 122,37 120,34 122,30 117,23.5 110,21 106,19 109,12 105,9 101,13 99,10 103,2 100,6 98,12 97,17 94,16 90,22 86,20 80,15 80,11 77,8 73,17 72,21 67,25 57,26 56,27 50,30 48,30 51,25 56,24.5 60,22.5 55,17 44,12.6 39,21 35,28 34,31 36,36 28,36.5 27,40 33,42 41,41.5 38,45 33,45.5 28,44 28,41.5 23,40 23,37 20,40 13,45.5 18,40 16,38 10,44 3,43 0,39 -5,36"),
  britain: L("-5,50 1,51.5 -2,55 -3,58.5 -6,57 -3,54 -5,52"),
  japan: L("130,31 136,34 140,35.5 142,40 145,44 141,45 140,41 136,36.5 131,34"),
  sumatra: L("95,5 104,-3 106,-6 101,-2"), java: L("105,-6.5 114,-7.5 114,-8.6 106,-7.5"), borneo: L("109,1 117,7 119,5 116,-4 110,-3"),
  guinea: L("131,-1 141,-2.5 148,-6 150,-10.5 143,-9 138,-8 133,-4"), philippines: L("120,18 122,18 126,7 122,7"),
  australia: L("114,-22 114,-34 118,-35 124,-33 131,-31.5 136,-35 140,-38 146,-39 150,-37 153,-29 153,-25 146,-19 142,-11 140,-17.5 136,-15 136,-12 130,-13 126,-14 122,-18"),
  zealand: L("173,-35 178,-38 175,-41 168,-46.5 167,-45 173,-41 174,-38.5"),
  northam: L("-168,66 -156,71 -130,70 -115,68 -95,68 -94,72 -85,69 -82,67 -87,64 -94,60 -93,57 -82,55 -80,51 -79,55 -77,58 -78,62 -70,61 -65,58.5 -60,55 -56,52 -66,50 -65,48 -61,46 -70,43.5 -70,41.5 -74,40 -76,35 -81,31 -80,25.5 -83,29 -90,30 -97,27.5 -97,22 -94,18 -91,19 -87,21 -88,16 -83,15 -83,10 -79,9 -80,7.5 -86,11.5 -94,16 -105,20 -112,29 -114,31 -110,23.5 -115,30 -117,33 -124,40 -124,47 -130,54 -140,60 -150,60 -158,56.5 -164,54.5 -158,59 -165,61 -161,64.5"),
  greenland: L("-73,78 -55,70 -50,62 -44,60 -40,65 -22,70 -18,80 -35,83.5 -60,82"),
  southam: L("-79,9 -72,12 -62,10.5 -51,4 -50,0 -35,-6 -39,-15 -41,-22 -48,-26 -53,-34 -58,-36 -62,-39 -65,-43 -69,-52 -68,-55 -74,-52 -75,-45 -71,-30 -70,-18 -76,-14 -81,-5 -80,1 -77,7"),
  antarctica: L("-180,-78 -150,-76 -120,-73 -90,-72 -65,-65 -60,-74 -30,-77 0,-70 40,-68 80,-67 120,-66 150,-68 170,-73"),
};
const rad = Math.PI / 180;
/** Orthographic view centred on lon0, lat0 -> [x, y, z] on a unit sphere (y up on screen is negative). */
export const ortho = (lon: number, lat: number, lon0: number, lat0: number): [number, number, number] => {
  const l = (lon - lon0) * rad, p = lat * rad, q = lat0 * rad;
  return [Math.cos(p) * Math.sin(l), -(Math.cos(q) * Math.sin(p) - Math.sin(q) * Math.cos(p) * Math.cos(l)), Math.sin(q) * Math.sin(p) + Math.cos(q) * Math.cos(p) * Math.cos(l)];
};
/** Land outline on a globe; parts behind the edge are pressed to the rim. "" when fully hidden. */
export const landPath = (poly: V2[], cx: number, cy: number, r: number, lon0: number, lat0: number) => {
  const out: V2[] = []; let seen = false;
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length], n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 9));
    for (let k = 0; k < n; k++) {
      const [x, y, z] = ortho(mix(p[0], q[0], k / n), mix(p[1], q[1], k / n), lon0, lat0);
      if (z > 0) { seen = true; out.push([cx + x * r, cy + y * r]); } else { const h = Math.hypot(x, y) || 1; out.push([cx + (x / h) * r, cy + (y / h) * r]); }
    }
  });
  return seen ? pathOf(out, true) : "";
};

export const Stars: React.FC<{ n?: number; seed?: string }> = ({ n = 130, seed = "st" }) => {
  const f = useCurrentFrame();
  return <>{Array.from({ length: n }, (_, i) => <circle key={i} cx={n1(random(`${seed}x${i}`) * 1920)} cy={n1(random(`${seed}y${i}`) * 1080)} r={n1(0.8 + 2.2 * random(`${seed}r${i}`) ** 3)} fill={random(`${seed}c${i}`) > 0.7 ? "#FFE3BF" : "#DCE8FF"} opacity={n1(0.5 + 0.35 * Math.sin(f / 9 + i * 2.4))} />)}</>;
};

/** Mound lying on a circle (the core): angles in degrees from straight up, H px tall. */
export const mound = (cx: number, cy: number, rc: number, a0: number, a1: number, H: number, seed: number, k = 1) => {
  const top: V2[] = [], base: V2[] = [];
  for (let i = 0; i <= 44; i++) {
    const u = i / 44, a = mix(a0, a1, u) * rad;
    const e = Math.pow(Math.sin(u * Math.PI), 0.55), h = H * k * e * (0.86 + 0.14 * wob(u * 9, seed));
    top.push([cx + Math.sin(a) * (rc + h), cy - Math.cos(a) * (rc + h)]);
    base.unshift([cx + Math.sin(a) * (rc - 4), cy - Math.cos(a) * (rc - 4)]);
  }
  return pathOf([...top, ...base], true);
};

// ---------- Stand-ins for the Blender plates ----------
const RINGS = 15, SEG = 40;
/** Falling down a wine-red shaft; masses 0..1 brings two huge crimson shapes out of the haze. */
export const Shaft: React.FC<{ p: number; masses?: number; speed?: number }> = ({ p, masses = 0, speed = 1 }) => {
  const rings = Array.from({ length: RINGS }, (_, i) => {
    const z = (i + ((p * 0.075 * speed) % 1)) / RINGS, id = i - Math.floor(p * 0.075 * speed);
    return { z, id, r: 70 / (1.04 - z) ** 1.55 };
  });
  const lobes = (cx: number, s: number) => pathOf(Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * TAU, r = 430 * (1 + 0.13 * wob(a * 2, s)); return [cx + Math.cos(a) * r * 0.9, 600 + Math.sin(a) * r * 1.15] as V2; }), true);
  return (
    <Full>
      <defs>
        <radialGradient id="shBg"><stop offset="0" stopColor="#FFD9A0" /><stop offset="0.07" stopColor="#FF9A52" /><stop offset="0.2" stopColor="#B52B33" /><stop offset="0.55" stopColor="#5A1022" /><stop offset="1" stopColor="#2A0713" /></radialGradient>
        <radialGradient id="shMass" cx="0.5" cy="0.35"><stop offset="0" stopColor="#FF5A6E" /><stop offset="0.45" stopColor="#B01236" /><stop offset="1" stopColor="#3D0618" /></radialGradient>
        <radialGradient id="shHaze"><stop offset="0" stopColor="#FFB37A" stopOpacity="0.6" /><stop offset="1" stopColor="#FFB37A" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width={1920} height={1080} fill="url(#shBg)" />
      {rings.map(({ z, id, r }) => {
        const pts = Array.from({ length: SEG }, (_, k) => { const a = (k / SEG) * TAU, q = r * (1 + 0.16 * wob(a * 3, id * 1.31) + 0.07 * (random(`sh${id}-${k}`) - 0.5)); return [960 + Math.cos(a) * q * 1.32, 540 + Math.sin(a) * q] as V2; });
        const lit = clamp01(1 - z * 1.05);
        return <g key={id} opacity={Math.min(1, z * 7)}>
          <path d={`${pathOf(pts, true)}M-400 -400H2320V1480H-400Z`} fillRule="evenodd" fill={hexMix(id % 2 ? "#3A0A1A" : "#4C1020", "#A33038", lit * 0.8)} />
          <path d={pathOf(pts, true)} fill="none" stroke={hexMix("#8A2030", "#FFB067", lit)} strokeWidth={1.5 + z * 9} opacity={0.55} />
          {Array.from({ length: 5 }, (_, k) => { const a = random(`sa${id}${k}`) * TAU, q = r * (1.25 + 0.3 * random(`sq${id}${k}`)), w = r * 0.22; return <path key={k} d={`M${n1(960 + Math.cos(a) * q * 1.32)} ${n1(540 + Math.sin(a) * q)}l${n1(Math.cos(a) * w)} ${n1(Math.sin(a) * w)}l${n1(-Math.sin(a) * w * 0.35)} ${n1(Math.cos(a) * w * 0.35)}l${n1(Math.cos(a) * w * 1.1)} ${n1(Math.sin(a) * w * 1.1)}`} fill="none" stroke="#FF7A3C" strokeWidth={1 + z * 7} strokeLinejoin="round" opacity={0.75} />; })}
        </g>;
      })}
      {masses > 0 ? <g opacity={clamp01(masses * 1.5)}>
        <g transform={`translate(${-300 * (1 - masses)} 0)`}><path d={lobes(250, 1)} fill="url(#shMass)" /><path d={lobes(250, 1)} fill="none" stroke="#FF8C8C" strokeWidth={5} opacity={0.4} /></g>
        <g transform={`translate(${300 * (1 - masses)} 0)`}><path d={lobes(1670, 2.2)} fill="url(#shMass)" /><path d={lobes(1670, 2.2)} fill="none" stroke="#FF8C8C" strokeWidth={5} opacity={0.4} /></g>
        <ellipse cx={960} cy={600} rx={900} ry={420} fill="url(#shHaze)" opacity={1 - masses * 0.6} />
      </g> : null}
    </Full>
  );
};

/** See-through Earth with two blobs on the core. lon: longitude facing us. africa: 0..1 highlight. */
export const GlassEarth: React.FC<{ lon: number; lat?: number; cx?: number; cy?: number; r?: number; africa?: number; p?: number }> = ({ lon, lat = -4, cx = 960, cy = 480, r = 390, africa = 0, p = 0 }) => {
  const rc = r * 0.546, h = (r * 1000) / 6371;
  const blob = (l0: number, b0: number, s: number) => {
    const z0 = ortho(l0, b0, lon, lat)[2];
    const layers = Array.from({ length: 12 }, (_, i) => {
      const u = i / 11, R = rc + h * u, A = 31 * Math.sqrt(1 - u * u * 0.93);
      return pathOf(Array.from({ length: 36 }, (_, k) => {
        const a = (k / 36) * TAU, w = A * (1 + 0.2 * wob(a * 2, s + u)), [x, y, z] = ortho(l0 + (Math.cos(a) * w * 1.35), Math.max(-80, Math.min(80, b0 + Math.sin(a) * w * 0.85)), lon, lat);
        const m = z < 0 && z0 > 0 ? 1 / (Math.hypot(x, y) || 1) : 1;
        return [cx + x * m * R, cy + y * m * R] as V2;
      }), true);
    });
    return { z0, el: <g key={s} opacity={z0 > 0 ? 1 : 0.55}>{layers.map((d, i) => <path key={i} d={d} fill={hexMix("#5E0828", "#FF4E86", i / 11)} opacity={0.93} />)}</g> };
  };
  const bs = [blob(12, -10, 1), blob(-170, -12, 5)];
  return (
    <g>
      <defs>
        <radialGradient id="geCore" cx="0.42" cy="0.36"><stop offset="0" stopColor="#FFF3C0" /><stop offset="0.45" stopColor="#FFC043" /><stop offset="1" stopColor="#C4550F" /></radialGradient>
        <radialGradient id="geGlow"><stop offset="0.3" stopColor="#FF9C3A" stopOpacity="0.75" /><stop offset="1" stopColor="#FF5A2A" stopOpacity="0" /></radialGradient>
        <radialGradient id="geGlass"><stop offset="0.55" stopColor="#4FA8FF" stopOpacity="0.06" /><stop offset="0.88" stopColor="#4FA8FF" stopOpacity="0.2" /><stop offset="1" stopColor="#A8DCFF" stopOpacity="0.6" /></radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={r * 1.25} fill="url(#geGlow)" opacity={0.35 + 0.05 * Math.sin(p / 8)} />
      {Object.values(LAND).map((d, i) => { const q = landPath(d, cx, cy, r, lon + 180, -lat); return q ? <path key={i} d={q} transform={`translate(${2 * cx} 0) scale(-1 1)`} fill="none" stroke="#6FB6E8" strokeWidth={1.5} opacity={0.22} /> : null; })}
      {bs.filter((b) => b.z0 <= 0).map((b) => b.el)}
      <circle cx={cx} cy={cy} r={rc} fill="url(#geCore)" />
      {bs.filter((b) => b.z0 > 0).map((b) => b.el)}
      <circle cx={cx} cy={cy} r={r} fill="url(#geGlass)" stroke="#BDE6FF" strokeWidth={3} />
      {Object.entries(LAND).map(([k, d]) => { const q = landPath(d, cx, cy, r, lon, lat); return q ? <path key={k} d={q} fill={k === "africa" ? `rgba(160,225,255,${0.08 + 0.25 * africa})` : "rgba(130,205,255,0.08)"} stroke={k === "africa" ? hexMix("#8FD2FF", "#FFFFFF", africa) : "#8FD2FF"} strokeWidth={k === "africa" ? 3 + 4 * africa : 3} strokeLinejoin="round" /> : null; })}
    </g>
  );
};

/** Sea of liquid iron: horizon at y 400 under a rock ceiling. */
export const IronSea: React.FC<{ p: number; ceiling?: boolean }> = ({ p, ceiling = true }) => {
  const drop = ceiling ? 1 - ramp(p, 0, 40, Easing.out(Easing.cubic)) : 0;
  const roof = useMemo(() => pathOf([[-60, -700], ...Array.from({ length: 61 }, (_, i) => [-60 + i * 34, 205 + 45 * wob(i * 0.6, 3) + 34 * (random(`rf${i}`) - 0.5)] as V2), [1980, -700]], true), []);
  return (
    <Full>
      <defs>
        <linearGradient id="isAir" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5A1A12" /><stop offset="0.7" stopColor="#E0672A" /><stop offset="1" stopColor="#FFE6A8" /></linearGradient>
        <linearGradient id="isRoof" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1C070B" /><stop offset="0.75" stopColor="#35101A" /><stop offset="1" stopColor="#8E3426" /></linearGradient>
        <radialGradient id="isSun"><stop offset="0" stopColor="#FFF6D6" stopOpacity="0.95" /><stop offset="1" stopColor="#FFC25A" stopOpacity="0" /></radialGradient>
      </defs>
      <g transform={`translate(0 ${drop * 420})`}>
        <rect y={-500} width={1920} height={920} fill="url(#isAir)" />
        <ellipse cx={960} cy={400} rx={1000} ry={150} fill="url(#isSun)" />
        <rect y={398} width={1920} height={900} fill="#E88A2A" />
        {Array.from({ length: 24 }, (_, i) => {
          const u = (i + ((p * 0.05) % 1)) / 24, id = i - Math.floor(p * 0.05), y = 400 + 760 * u ** 1.9, amp = 2 + 46 * u ** 1.5;
          const w = 0.012 / (0.12 + u * 1.3), pts = Array.from({ length: 49 }, (_, k) => { const x = -20 + k * 41; return [x, y + amp * wob((x - 960) * w + p * 0.03, id * 2.7)] as V2; });
          const d = pathOf(pts);
          return <g key={id}><path d={`${d}L1980 1700L-20 1700Z`} fill={hexMix(id % 2 ? "#F7A93C" : "#D9701F", id % 2 ? "#A2431A" : "#7A2A14", u * 0.95)} opacity={0.82} /><path d={d} fill="none" stroke="#FFF0BE" strokeWidth={1 + 6 * u} opacity={0.28 + 0.5 * random(`is${id}`)} /></g>;
        })}
        {Array.from({ length: 40 }, (_, i) => { const t = ((p + i * 17) % 70) / 70, x = random(`sx${i}`) * 1920, y = mix(980, 330, random(`sy${i}`)); return <circle key={i} cx={n1(x + 30 * Math.sin(p / 14 + i))} cy={n1(y - t * 240)} r={n1((1 - t) * (2 + 4 * random(`sr${i}`)))} fill="#FFF3C4" opacity={0.9} />; })}
      </g>
      {ceiling ? <g transform={`translate(0 ${-drop * 900 + drop * 1700})`}><path d={roof} fill="url(#isRoof)" /><path d={roof} fill="none" stroke="#FFA24D" strokeWidth={6} opacity={0.6} /></g> : null}
    </Full>
  );
};

/** Night mountains, frozen lake and moving green curtains. */
export const AuroraSky: React.FC<{ p: number }> = ({ p }) => {
  const ridge = (b: number, a: number, s: number, st: number) => pathOf([[-10, 1090], ...Array.from({ length: Math.ceil(1960 / st) + 1 }, (_, i) => [-10 + i * st, b + a * wob(i * 0.55, s) + a * 0.5 * (random(`rg${s}${i}`) - 0.5)] as V2), [1960, 1090]], true);
  const [m1, m2] = useMemo(() => [ridge(600, 90, 2, 46), ridge(700, 60, 7, 62)], []);
  const curtain = (k: number) => Array.from({ length: 64 }, (_, i) => {
    const u = i / 63, x = -40 + u * 2000 + 70 * wob(u * 7 + p * 0.02, k), y = 430 - k * 60 + 90 * wob(u * 5 + p * 0.014, k * 3) , h = 250 + 120 * wob(u * 12 - p * 0.04, k * 5) + 60;
    return <rect key={`${k}${i}`} x={n1(x)} y={n1(y - h)} width={38} height={n1(h)} fill="url(#auC)" opacity={n1(0.3 + 0.35 * (0.5 + 0.5 * wob(u * 16 + p * 0.06, k)) + 0.1)} />;
  });
  return (
    <Full>
      <defs>
        <linearGradient id="auS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0A1240" /><stop offset="0.6" stopColor="#1B4A6B" /><stop offset="1" stopColor="#2E7C86" /></linearGradient>
        <linearGradient id="auC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#A04CFF" stopOpacity="0" /><stop offset="0.3" stopColor="#9A6CFF" stopOpacity="0.5" /><stop offset="0.68" stopColor="#3CFFA0" stopOpacity="0.9" /><stop offset="1" stopColor="#3CFFA0" stopOpacity="0" /></linearGradient>
        <linearGradient id="auM" x1="0" y1="0" x2="0" y2="1"><stop offset="0.45" stopColor="#CFEAF2" /><stop offset="0.75" stopColor="#3A6C8C" /></linearGradient>
        <linearGradient id="auL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5BE8B0" /><stop offset="0.5" stopColor="#2A7F92" /><stop offset="1" stopColor="#123456" /></linearGradient>
      </defs>
      <rect width={1920} height={1080} fill="url(#auS)" /><Stars n={90} seed="au" />
      {curtain(0)}{curtain(1)}
      <path d={m1} fill="url(#auM)" /><path d={m2} fill="#1E4663" />
      <rect y={790} width={1920} height={300} fill="url(#auL)" />
      {Array.from({ length: 26 }, (_, i) => <rect key={i} x={n1(random(`lx${i}`) * 1800 + 20 * Math.sin(p / 20 + i))} y={n1(805 + 270 * random(`ly${i}`))} width={n1(80 + 260 * random(`lw${i}`))} height={4} rx={2} fill="#C9FFE6" opacity={0.28} />)}
    </Full>
  );
};
