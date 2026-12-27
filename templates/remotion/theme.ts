import { createContext, useContext } from "react";

/**
 * Overlay colours derived from what is BEHIND the overlay, so type and charts stay sharp on light and dark shots.
 * Wrap each scene: <ThemeContext.Provider value={makeTheme({ bg: "#DDF1F8", accent: "#0077A8" })}>
 * `bg` is the average colour of the picture where the text sits, not necessarily the whole frame.
 */
export type Theme = { bg: string; dark: boolean; ink: string; accent: string; soft: string; muted: string; halo: string };

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (c: number[]) => "#" + c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
const lum = (h: string) => {
  const [r, g, b] = rgb(h).map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** WCAG contrast ratio of two #RRGGBB colours. */
export const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
/** Moves `color` toward white or black, only as far as needed to reach `min` contrast on `bg`. */
export const readable = (color: string, bg: string, min: number) => {
  const to = contrast("#ffffff", bg) > contrast("#000000", bg) ? 255 : 0;
  const c = rgb(color);
  for (let t = 0; t < 1; t += 0.04) {
    const k = hex(c.map((v) => v + (to - v) * t));
    if (contrast(k, bg) >= min) return k;
  }
  return to ? "#ffffff" : "#000000";
};

/** bg, accent: #RRGGBB. soft: second data colour. ink: headline colour (default warm white or near-black). */
export const makeTheme = ({ bg, accent, soft, ink }: { bg: string; accent: string; soft?: string; ink?: string }): Theme => {
  const dark = contrast("#ffffff", bg) > contrast("#000000", bg);
  const main = readable(ink ?? (dark ? "#F2EBDD" : "#15181C"), bg, 7);
  return {
    bg,
    dark,
    ink: main,
    accent: readable(accent, bg, 4.5),
    soft: readable(soft ?? (dark ? "#DCE4F5" : "#3C4A66"), bg, 4.5),
    muted: readable(dark ? "#B9B1A2" : "#5B6068", bg, 4.5),
    halo: `rgba(${rgb(bg).join(",")},0.9)`,
  };
};

export const ThemeContext = createContext<Theme>(makeTheme({ bg: "#101014", accent: "#FFA51F" }));
export const useTheme = () => useContext(ThemeContext);
