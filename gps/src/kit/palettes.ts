import { makeTheme } from "../../../templates/remotion/theme";

/** Four worlds, one per kind of subject. Every colour here is readable as text on `bg` except `line`, `panel` and `glow`. */
const pal = (p: { bg: string; bg2: string; ink: string; muted: string; blue: string; amber: string; red: string; green: string; line: string; panel: string; glow: string }) => ({
  ...p,
  theme: makeTheme({ bg: p.bg, accent: p.blue, soft: p.amber, ink: p.ink }),
});
export type Palette = ReturnType<typeof pal>;

export const SLATE = pal({ bg: "#E4ECF4", bg2: "#CCDAE8", ink: "#14263C", muted: "#4C6078", blue: "#0B5FD0", amber: "#A24E00", red: "#BE2F22", green: "#0E6E4E", line: "#9FB2C6", panel: "#F6FAFD", glow: "#2F86FF" });
export const ORBIT = pal({ bg: "#0B1E4A", bg2: "#1A4391", ink: "#F6F2E8", muted: "#B4C5E6", blue: "#86C5FF", amber: "#FFC05C", red: "#FF9A86", green: "#7FE3BC", line: "#4A6BB0", panel: "#12295F", glow: "#4FA3FF" });
export const PAPER = pal({ bg: "#F4ECDD", bg2: "#E9DEC8", ink: "#1D2836", muted: "#645B4C", blue: "#1C56B0", amber: "#9C5400", red: "#AE3323", green: "#2B6A45", line: "#BDAF95", panel: "#FBF6EB", glow: "#E9A13B" });
export const STUDIO = pal({ bg: "#EBD8BF", bg2: "#D3A97C", ink: "#2B1A10", muted: "#664631", blue: "#1C4F8F", amber: "#8A4208", red: "#9C2A1B", green: "#2F5E3C", line: "#BC9670", panel: "#F7EAD8", glow: "#FFB45A" });
