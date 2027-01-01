import React, { useMemo } from "react";
import { AbsoluteFill, Img, OffthreadVideo, random, staticFile, useCurrentFrame } from "remotion";
import type { RealFile } from "./Evidence";
import { sans } from "./fonts";
import { clamp01, ramp, springAt } from "./math";
import { useCam } from "./Rig";
import type { Place, World } from "./storyboard";

/** One print on the desk. x, y: its middle; w: width (world units, 1000 = a good print); r: degrees; at: scene frame it is laid down (left out: it lies there from the start); start: first frame of a clip. */
export type PrintAt = { m: RealFile; label: string; note?: string; x: number; y: number; w?: number; r?: number; at?: number; start?: number; /** height over width, when only part of it is shown: a crop round `focus` (0..1) */ ratio?: number; focus?: [number, number] };
const size = (p: PrintAt) => { const w = p.w ?? 1000; return [w, w * (p.ratio ?? p.m.size[1] / p.m.size[0])] as const; };
/** Stations for the Rig: every print by its name, filling the width of the frame, and `all` = the whole desk. */
export const boardWorld = (prints: Record<string, PrintAt>, W = 1080, H = 1920): World => {
  const P = Object.values(prints), x0 = Math.min(...P.map((p) => p.x - size(p)[0] / 2)), x1 = Math.max(...P.map((p) => p.x + size(p)[0] / 2)), y0 = Math.min(...P.map((p) => p.y - size(p)[1] / 2)), y1 = Math.max(...P.map((p) => p.y + size(p)[1] / 2));
  const one = (p: PrintAt): Place => { const [w, h] = size(p); return { x: p.x, y: p.y, z: Math.min((W * 0.86) / w, (H * 0.56) / h), r: -(p.r ?? 0) * 0.6, at: [0.5, 0.41] }; };
  return { ...Object.fromEntries(Object.entries(prints).map(([k, p]) => [k, one(p)])), all: { x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: Math.min((W * 0.9) / (x1 - x0), (H * 0.66) / (y1 - y0)) } };
};

/**
 * Several real pictures as prints on a dark desk, with one camera that travels from print to print, so still photos become one journey. Use it inside a Rig with boardWorld(prints); media_mode archival_plate.
 * prints: from real.json, each with an honest label (REAL PHOTO, 1943). thread: names in order; an amber thread runs between them, drawn up to `t` (0..number of legs). The photos themselves stay untouched: only cropped, turned and lit.
 */
export const PhotoBoard: React.FC<{ prints: Record<string, PrintAt>; thread?: string[]; t?: number; desk?: string }> = ({ prints, thread, t = 0, desk = "#23272F" }) => {
  const cam = useCam(), f = useCurrentFrame(), o = cam.at([0, 0]), scratches = useMemo(() => Array.from({ length: 60 }, (_, i) => ({ x: (random(`dx${i}`) - 0.5) * 7000, y: (random(`dy${i}`) - 0.5) * 9000, l: 200 + 900 * random(`dl${i}`), a: (random(`da${i}`) - 0.5) * 14 })), []);
  const legs = (thread ?? []).map((k) => prints[k]).filter(Boolean).map((p) => [p.x, p.y - size(p)[1] / 2 + 30]);
  return (
    <AbsoluteFill style={{ background: desk, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `translate(${o.x}px, ${o.y}px) rotate(${cam.view.r}deg) scale(${o.s})` }}>
        <div style={{ position: "absolute", left: -6000, top: -7000, width: 12000, height: 14000, background: `radial-gradient(ellipse at 45% 42%, rgba(255,214,150,0.16), rgba(255,214,150,0) 45%), repeating-linear-gradient(91deg, rgba(255,255,255,0.018) 0 3px, rgba(0,0,0,0.03) 3px 11px)` }} />
        {scratches.map((s, i) => <div key={i} style={{ position: "absolute", left: s.x, top: s.y, width: s.l, height: 2, background: "rgba(255,255,255,0.05)", transform: `rotate(${s.a}deg)` }} />)}
        {Object.entries(prints).map(([k, p]) => {
          const inn = p.at === undefined ? 1 : springAt(f, p.at, 17, 150); if (inn <= 0.001) return null; const [w, h] = size(p), rim = w * 0.028, foot = w * 0.13, K = Math.max(w / p.m.size[0], h / p.m.size[1]), iw = p.m.size[0] * K, ih = p.m.size[1] * K, [fx, fy] = p.focus ?? [0.5, 0.5];
          const pic: React.CSSProperties = { position: "absolute", width: iw, height: ih, maxWidth: "none", left: Math.max(w - iw, Math.min(0, w / 2 - fx * iw)), top: Math.max(h - ih, Math.min(0, h / 2 - fy * ih)) }, up = 1 - inn;
          // the caption of a print shows only while all of it is in the picture and above the subtitles
          const turn = ((p.r ?? 0) * Math.PI) / 180, corner = (a: number, b: number) => cam.at([p.x + a * Math.cos(turn) - b * Math.sin(turn), p.y + a * Math.sin(turn) + b * Math.cos(turn)]), by = `${p.note ? `${p.note}  |  ` : ""}${p.m.kind === "clip" ? "Video" : "Photo"}: ${p.m.badge}`, right = Math.min(w / 2, Math.max(p.label.length * 0.034, by.length * 0.0165) * w - w / 2), C = [corner(-w / 2, h / 2), corner(right, h / 2), corner(-w / 2, h / 2 + foot * 0.85), corner(right, h / 2 + foot * 0.85)], room = Math.min(...C.map((c) => Math.min(c.x - 6, cam.W - 6 - c.x, cam.H * (cam.H > cam.W ? 0.82 : 0.88) - 6 - c.y))), told = clamp01(room / 24);
          return (
            <div key={k} style={{ position: "absolute", left: p.x - w / 2 - rim, top: p.y - h / 2 - rim, width: w + 2 * rim, height: h + rim + foot, background: "#F1ECE0", borderRadius: 6, boxShadow: `0 ${10 + 90 * up}px ${34 + 120 * up}px rgba(0,0,0,${0.6 - 0.3 * up})`, transform: `rotate(${(p.r ?? 0) + 7 * up}deg) scale(${1 + 0.35 * up})`, opacity: Math.min(1, inn * 2.5) }}>
              <div style={{ position: "absolute", left: rim, top: rim, width: w, height: h, overflow: "hidden", background: "#111" }}>{p.m.kind === "clip" ? <OffthreadVideo src={staticFile(p.m.file)} trimBefore={p.start ?? 0} muted style={pic} /> : <Img src={staticFile(p.m.file)} style={pic} />}</div>
              {told > 0 ? <div data-qa="credit" style={{ opacity: told, position: "absolute", left: rim, bottom: 0, height: foot, display: "flex", flexDirection: "column", justifyContent: "center", fontFamily: `${sans}, "Segoe UI", Arial, sans-serif`, color: "#20242C", whiteSpace: "nowrap", lineHeight: 1.12 }}>
                <div style={{ fontWeight: 700, fontSize: w * 0.05 }}>{p.label}</div><div style={{ fontWeight: 500, fontSize: w * 0.03, color: "#4B525E" }}>{by}</div>
              </div> : null}
              <div style={{ position: "absolute", left: "50%", top: -w * 0.022, width: w * 0.05, height: w * 0.05, marginLeft: -w * 0.025, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #FFE08A, #E09B12 55%, #8A5A04)", boxShadow: "6px 14px 14px rgba(0,0,0,0.5)" }} />
            </div>
          );
        })}
        {legs.length > 1 ? <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>{legs.slice(1).map((b, i) => { const a = legs[i], k = ramp(t, i, i + 1, (u) => u), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + 60, d = `M${a[0]} ${a[1]}Q${mx} ${my} ${b[0]} ${b[1]}`; return k > 0 ? <g key={i} fill="none" strokeLinecap="round"><path d={d} transform="translate(8 16)" stroke="rgba(0,0,0,0.45)" strokeWidth={11} pathLength={1} strokeDasharray={`${k} 1.1`} /><path d={d} stroke="#FFB31A" strokeWidth={9} pathLength={1} strokeDasharray={`${k} 1.1`} /></g> : null; })}</svg> : null}
      </div>
    </AbsoluteFill>
  );
};
