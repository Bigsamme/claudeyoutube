// One full-size frame of a film without its captions, for the thumbnail. Called by thumbnail.py:  node scripts/thumbnail_frame.mjs QA.json SECONDS OUT.png
// The film must be wrapped in <QaStage> and its captions marked data-qa="caption" (templates/remotion/SafeZone.tsx), as the QA gate already requires.
import { readFileSync } from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
const [qa, seconds, output] = process.argv.slice(2), cfg = JSON.parse(readFileSync(qa, "utf8")), cwd = process.cwd() + "/";
const serveUrl = await bundle({ entryPoint: cwd + cfg.entry, publicDir: cwd + cfg.publicDir });
const base = { serveUrl, chromiumOptions: { gl: "angle" }, logLevel: "error", inputProps: { noCaptions: true } };
const composition = await selectComposition({ ...base, id: cfg.composition });
await renderStill({ ...base, composition, frame: Math.min(composition.durationInFrames - 1, Math.round(Number(seconds) * composition.fps)), output, imageFormat: "png" });
process.exit(0);
