import React, { useLayoutEffect, useState } from "react";
import { Freeze, continueRender, delayRender, getInputProps, useCurrentFrame, useVideoConfig } from "remotion";

/** Caption band = bottom 18% on vertical, 12% on horizontal. Diagrams, labels and counters go in content.top..content.bottom. */
export const safeZone = (width: number, height: number) => {
  const band = Math.round(height * (height > width ? 0.18 : 0.12));
  const side = Math.round(width * 0.06);
  return {
    caption: { top: height - band, bottom: height - Math.round(height * 0.02), left: side, right: side },
    content: { top: Math.round(height * 0.05), bottom: height - band - Math.round(height * 0.01), left: side, right: side },
  };
};
export const useSafeZone = () => {
  const { width, height } = useVideoConfig();
  return safeZone(width, height);
};

/** Puts captions at the top of the reserved band (furthest from the YouTube Shorts title and buttons) and marks them for the QA gate. Children must not position themselves. */
export const CaptionBand: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { caption: c } = useSafeZone();
  return (
    <div data-qa="caption" style={{ position: "absolute", top: c.top, height: c.bottom - c.top, left: c.left, right: c.right, display: "flex", alignItems: "flex-start", justifyContent: "center", textAlign: "center" }}>
      {children}
    </div>
  );
};

type Box = { text: string; caption: boolean; stamp: boolean; credit: boolean; x: number; y: number; w: number; h: number; color: string; stroke: string | null };

const measure = (): Box[] => {
  const groups = new Map<Element, Box & { r: number; b: number }>();
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const el = n.parentElement;
    if (!el || !n.textContent?.trim() || el.closest("script,style")) continue;
    let opacity = 1;
    let group: Element | null = null;
    for (let p: Element | null = el; p && p !== document.body; p = p.parentElement) {
      const s = getComputedStyle(p);
      opacity *= Number(s.opacity);
      if (s.visibility === "hidden" || s.display === "none") opacity = 0;
      if (!group && (p.tagName === "text" || s.position === "absolute" || p.hasAttribute("data-qa"))) group = p;
    }
    if (opacity < 0.6) continue; // still fading in or out
    const range = document.createRange();
    range.selectNodeContents(n);
    const r = range.getBoundingClientRect();
    // Glyphs fill roughly the middle 60% of a line box; then cut away whatever a reveal mask still hides.
    const q = { left: r.left, right: r.right, top: r.top + r.height * 0.2, bottom: r.bottom - r.height * 0.2 };
    const full = (q.right - q.left) * (q.bottom - q.top);
    for (let p: Element | null = el; p && p !== document.body; p = p.parentElement) {
      if (getComputedStyle(p).overflow !== "hidden" || p.clientWidth >= window.innerWidth) continue;
      const m = p.getBoundingClientRect();
      q.left = Math.max(q.left, m.left); q.right = Math.min(q.right, m.right); q.top = Math.max(q.top, m.top); q.bottom = Math.min(q.bottom, m.bottom);
    }
    if (q.right <= q.left || q.bottom <= q.top || (q.right - q.left) * (q.bottom - q.top) < full * 0.6) continue;
    const s = getComputedStyle(el);
    const svg = el instanceof SVGElement;
    const key = group ?? el;
    const g = groups.get(key);
    if (g) {
      g.text += n.textContent;
      g.x = Math.min(g.x, q.left); g.y = Math.min(g.y, q.top); g.r = Math.max(g.r, q.right); g.b = Math.max(g.b, q.bottom);
    } else {
      const stroke = parseFloat(s.webkitTextStrokeWidth) > 3 ? s.webkitTextStrokeColor : null;
      groups.set(key, { text: n.textContent, caption: !!el.closest("[data-qa=caption]"), stamp: !!el.closest("[data-qa=stamp]"), credit: !!el.closest("[data-qa=credit]"), x: q.left, y: q.top, r: q.right, b: q.bottom, w: 0, h: 0, color: svg ? s.fill : s.color, stroke });
    }
  }
  return [...groups.values()].map(({ r, b, ...g }) => ({ ...g, w: r - g.x, h: b - g.y }));
};

/**
 * Wrap the whole film in <QaStage>. It does nothing in a normal render. templates/qa/qa.mjs switches it on with the input prop
 * qaFrames: render frame 2i shows film frame qaFrames[i] and reports every visible text box; frame 2i+1 shows the same picture
 * with all text hidden, so contrast is read off the real background.
 * Mark a stamp that lands over other text on purpose with data-qa="stamp" (skips its overlap and contrast checks), and a source line or name plate with data-qa="credit" (it does not count as a beat's text layer).
 */
export const QaStage: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const { qaFrames: list, noCaptions } = getInputProps() as { qaFrames?: number[]; noCaptions?: boolean };
  if (noCaptions) return <><style>{"[data-qa=caption]{visibility:hidden!important}[data-qa=caption] *{visibility:hidden!important}"}</style>{children}</>; // for thumbnails
  if (!list) return <>{children}</>;
  const measureNow = frame % 2 === 0;
  return (
    <>
      <Freeze frame={list[Math.floor(frame / 2)]}>{children}</Freeze>
      {measureNow ? <Probe key={frame} index={frame / 2} /> : <style>{HIDE_TEXT}</style>}
    </>
  );
};
const HIDE_TEXT = "*{color:transparent!important;-webkit-text-stroke-color:transparent!important;text-shadow:none!important} svg text{fill:transparent!important;stroke:transparent!important}";
const Probe: React.FC<{ index: number }> = ({ index }) => {
  const [handle] = useState(() => delayRender("QA probe"));
  useLayoutEffect(() => {
    document.fonts.ready.then(() => requestAnimationFrame(() => requestAnimationFrame(() => {
      console.log(`QA:${JSON.stringify({ index, boxes: measure() })}`);
      continueRender(handle);
    })));
  }, [handle, index]);
  return null;
};
