// Fast look at a film: node night1/pipeline/stills.mjs ENTRY COMPOSITION PUBLIC_DIR OUT_DIR FRAME... [--full]
// Bundles once, then writes OUT_DIR/<frame>.jpeg plus OUT_DIR/sheet.jpg (all of them tiled). Half size unless --full. Run it through one.sh.
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
const a = process.argv.slice(2), full = a.includes("--full"); const [entry, id, pub, out, ...fr] = a.filter((x) => x !== "--full");
mkdirSync(out, { recursive: true });
const cwd = process.cwd() + "/";
const serveUrl = await bundle({ entryPoint: cwd + entry, publicDir: cwd + pub });
const browser = await openBrowser("chrome", { chromiumOptions: { gl: "angle" } });
const base = { serveUrl, puppeteerInstance: browser, chromiumOptions: { gl: "angle" }, logLevel: "error" };
const composition = await selectComposition({ ...base, id, inputProps: {} });
const files = fr.map((f) => `${out}/${Number(f)}.jpeg`), todo = fr.map(Number).entries(); // three pages share the frames
await Promise.all([0, 1, 2].map(async () => { for (const [i, f] of todo) await renderStill({ ...base, composition, frame: f, output: files[i], imageFormat: "jpeg", jpegQuality: 88, scale: full ? 1 : 0.5, inputProps: {} }); }));
await browser.close({ silent: true });
const v = composition.height > composition.width, tw = v ? 300 : 640, th = Math.round((tw * composition.height) / composition.width / 2) * 2, cols = Math.min(files.length, v ? 6 : 3);
if (files.length > 1) execFileSync("ffmpeg", ["-v", "error", "-y", ...files.flatMap((f) => ["-i", f]), "-filter_complex", files.map((_, i) => `[${i}]scale=${tw}:${th}[t${i}]`).join(";") + ";" + files.map((_, i) => `[t${i}]`).join("") + `xstack=inputs=${files.length}:fill=black:layout=${files.map((_, i) => `${(i % cols) * tw}_${Math.floor(i / cols) * th}`).join("|")}`, "-frames:v", "1", "-q:v", "3", `${out}/sheet.jpg`]);
console.log(`${files.length} stills in ${out}`);
