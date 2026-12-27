// Fast test frames: bundles once, renders the given frames, writes PNGs and one contact sheet to look at.
//   node gps/scripts/stills.mjs COMP OUT_DIR 40 200 560 ...        COMP: Film, hook, ch1 ... ch5. Frames are on that composition's clock.
//   SCALE=0.5 (default) is enough to judge layout; use SCALE=1 to check fine text.   COLS=3 sets the sheet width.
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import console from "node:console";
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const [comp, out, ...frames] = process.argv.slice(2);
const root = path.resolve(import.meta.dirname, "../..");
mkdirSync(out, { recursive: true });
const outDir = path.join(out, `.bundle-${process.pid}`);
const serveUrl = await bundle({ entryPoint: path.join(root, "gps/src/index.tsx"), publicDir: path.join(root, "public"), symlinkPublicDir: true, outDir, rspack: true });
const browser = await openBrowser("chrome", { chromiumOptions: { gl: "angle" } });
const opts = { serveUrl, id: comp, puppeteerInstance: browser, chromiumOptions: { gl: "angle" } };
const composition = await selectComposition(opts);
const files = [];
for (const f of frames) {
  const output = path.join(out, `${comp}-${String(f).padStart(5, "0")}.png`);
  await renderStill({ ...opts, composition, frame: Number(f), output, scale: Number(process.env.SCALE ?? 0.5), overwrite: true });
  files.push(output);
}
await browser.close({ silent: true });
rmSync(outDir, { recursive: true, force: true });
const cols = Math.min(files.length, Number(process.env.COLS ?? 3));
const sheet = path.join(out, `${comp}-sheet.png`);
execFileSync("ffmpeg", ["-v", "error", "-y", ...files.flatMap((f) => ["-i", f]), "-filter_complex",
  files.map((_, i) => `[${i}]scale=960:-1,pad=968:548:4:4:white[s${i}]`).join(";") + ";" + files.map((_, i) => `[s${i}]`).join("") + (files.length > 1 ? `xstack=inputs=${files.length}:fill=white:layout=${files.map((_, i) => `${(i % cols) * 968}_${Math.floor(i / cols) * 548}`).join("|")}` : "null"),
  "-frames:v", "1", sheet]);
console.log(`sheet: ${sheet}`);
