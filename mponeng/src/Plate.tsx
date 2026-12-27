import React from "react";
import { AbsoluteFill, OffthreadVideo, getStaticFiles, staticFile } from "remotion";

/**
 * Blender backdrop from public/plates/<name>.mp4, starting `offset` frames into the clip.
 * Until the plate is rendered it shows `fallback` (a gradient) so scenes can be built and previewed first.
 */
export const Plate: React.FC<{ name: "cage" | "tunnel" | "microbe" | "worlds"; offset?: number; fallback?: string }> = ({ name, offset = 0, fallback = "linear-gradient(#5A6470, #1B1F26)" }) => {
  const file = `plates/${name}.mp4`;
  const has = getStaticFiles().some((f) => f.name === file);
  if (!has) return <AbsoluteFill style={{ background: fallback }} />;
  return <OffthreadVideo src={staticFile(file)} trimBefore={offset} muted style={{ width: 1080, height: 1920 }} />;
};

/** Darkens the caption band so white captions stay readable over busy plates. */
export const CaptionShade: React.FC<{ strength?: number }> = ({ strength = 0.45 }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(0,0,0,${strength}) 68%, rgba(0,0,0,${strength}) 80%, rgba(0,0,0,0) 92%)` }} />
);
