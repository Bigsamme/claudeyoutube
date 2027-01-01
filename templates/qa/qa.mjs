// Blocking QA gate: run before every final render. Exit code 1 = do not encode.
//   node templates/qa/qa.mjs <video>/qa.json
// qa.json: { "entry", "composition", "publicDir", "timing", "storyboard", "every": 5, "checks": [{ "say": "sixty-two metres", "show": "12,262 m", "from": 0 }] }
//   timing: JSON with words [{t, s, e}] (text, start and end film frame) and cuts {scene: frame}. from: ignore words before this frame.
//   A check passes when `show` is on screen, fully counted up, by the frame `say` finishes being spoken.
//   range: [from, to] film frames: test only a part while building. A part never writes pass.json, so it can never be uploaded.
//   zone: { x: [48, 888], y: [288, 1248], captions: 1095 } replaces the default caption band: ALL text must stay inside the box, captions below `captions`, everything else above it. Films from the Mac may write it as safe: [x0, y0, x1, y1, captionTop].
//   thumb: a design (film/thumb.json, scripts/thumbnail_art.py), an image path, or seconds: the YouTube thumbnail (scripts/thumbnail.py).
//   hook: the Hook Lab's on-screen text (scripts/hook_lab.py): it must stand on the picture from the very first frame.
//   board: the storyboard with its cameras (night1/pipeline/continuity.py), by itself storyboard.json beside `timing`. Its beats are then tested one by one: ONE text layer each (captions, or the beat's own
//   label, or nothing), and every label really on screen before the beat ends. Source lines (data-qa="credit") do not count. Films without it are tested as always.
// Tests a frame every `every` seconds, after each cut and at each check: flat empty pictures (unbuilt scenes), clipped text, overlapping text, anything but captions
// in the caption band, captions outside it, contrast against the real background, a blank first 0.15 s on vertical films, counters that trail the voice.
// Writes render-queue/qa/<composition>/sheet-N.png (timestamped) and report.json. The film must be wrapped in <QaStage> (SafeZone.tsx).
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { cpus } from "node:os";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderFrames, selectComposition } from "@remotion/renderer";

const cfg = JSON.parse(readFileSync(process.argv[2], "utf8"));
const timing = JSON.parse(readFileSync(cfg.timing, "utf8"));
const out = cfg.out ?? `render-queue/qa/${cfg.composition}`; // out: only for tests, the uploader looks in render-queue/qa; // give each part of a film its own composition id
mkdirSync(out, { recursive: true });
rmSync(`${out}/pass.json`, { force: true }); // a crashed run must not leave an old pass behind
const problems = [];
const flag = (frame, kind, text) => problems.push({ frame, time: frame === null ? "-" : stamp(frame), kind, text });
const stamp = (f) => `${Math.floor(f / fps / 60)}:${((f / fps) % 60).toFixed(1).padStart(4, "0")}`;
const norm = (s) => s.toLowerCase().replace(/[^\w'-]/g, "");
let fps = 30;
const boardFile = cfg.board ?? cfg.timing.replace(/[^/\\]*$/, "storyboard.json"), board = existsSync(boardFile) ? JSON.parse(readFileSync(boardFile, "utf8")) : null;
const beats = board?.declared ? board.beats : [], beatAt = (f) => beats.find((b) => f < b.to) ?? beats[beats.length - 1], squash = (s) => s.replace(/\s+/g, "");
const looping = (f) => !!board?.loop && f >= board.total - board.loop; // the last frames fly into the first picture
const turning = (f) => beats.length > 0 && (looping(f) || board.sequences.some((q) => q.enter.frames && f >= q.from && f < q.from + q.enter.frames)); // one picture is being handed over to the next: both are in motion

if (!cfg.storyboard || !existsSync(cfg.storyboard)) flag(null, "storyboard", `missing ${cfg.storyboard ?? "script_storyboard.md"}`);

const serveUrl = await bundle({ entryPoint: process.cwd() + "/" + cfg.entry, publicDir: process.cwd() + "/" + cfg.publicDir });
const browser = await openBrowser("chrome", { chromiumOptions: { gl: "angle" } });
const base = { serveUrl, puppeteerInstance: browser, chromiumOptions: { gl: "angle" }, logLevel: "error" };
const comp = await selectComposition({ ...base, id: cfg.composition, inputProps: {} });
fps = comp.fps;
const { width: W, height: H, durationInFrames: total } = comp;
const s = cfg.safe, zone = cfg.zone ?? (s && { x: [s[0], s[2]], y: [s[1], s[3]], captions: s[4] ?? H - Math.round(H * (H > W ? 0.18 : 0.12)) });
const bandTop = H - Math.round(H * (H > W ? 0.18 : 0.12)); // same numbers as SafeZone.tsx

const marks = new Map();
const [lo, hi] = cfg.range ?? [0, total];
const opening = (H > W || cfg.hook) && lo === 0 ? [0, 4] : []; // the first 0.15 s of a Short: YouTube may show it as the cover
const letters = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
const mark = (f, why) => f >= lo && f < hi && f < total && marks.set(f, [...(marks.get(f) ?? []), why]);
for (const f of opening) mark(f, "opening");
for (let f = fps; f < total; f += fps * (cfg.every ?? 5)) mark(f, "");
for (const [k, f] of Object.entries(timing.cuts ?? {})) mark(f + 20, `cut ${k}`);
for (const b of beats) {
  let m = Math.round((b.from + b.to) / 2); while (turning(m) && m < b.to - 1) m++;
  mark(m, b.id);
  if (b.text.layer === "label") mark(Math.max(b.from, b.to - 8 - (b.to === board.total ? board.loop ?? 0 : 0)), `label ${b.id}`);
}
for (const c of cfg.checks ?? []) {
  const p = c.say.split(" ").map(norm);
  const i = timing.words.findIndex((w, k) => w.s >= (c.from ?? 0) && p.every((q, j) => timing.words[k + j] && norm(timing.words[k + j].t) === q));
  if (i < 0) { flag(null, "timing", `"${c.say}" is never spoken`); continue; }
  c.frame = timing.words[i + p.length - 1].e;
  mark(c.frame, `says ${c.say}`);
}

const SW = 270, SH = Math.round((270 * H) / W);
const pixels = (file) => execFileSync("ffmpeg", ["-v", "error", "-i", file, "-vf", `scale=${SW}:${SH}`, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], { maxBuffer: 1e8 });
const lum = (r, g, b) => [r, g, b].map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const rgb = (s) => (s.match(/[\d.]+/g) ?? [0, 0, 0]).slice(0, 3).map(Number);

const frames = [...marks.keys()].sort((a, b) => a - b);
const found = [];
await renderFrames({
  ...base, composition: comp, frameRange: [0, frames.length * 2 - 1], inputProps: { qaFrames: frames }, imageFormat: "png", scale: 0.35, muted: true,
  concurrency: Math.min(5, Math.max(1, cpus().length - 1)), outputDir: null, onStart: () => {}, onFrameUpdate: () => {},
  onBrowserLog: (l) => { if (l.text.startsWith("QA:")) { const q = JSON.parse(l.text.slice(3)); found[q.index] = q.boxes; } },
  onFrameBuffer: (buf, i) => writeFileSync(`${out}/${frames[Math.floor(i / 2)]}${i % 2 ? "-bg" : ""}.png`, buf),
});
await browser.close({ silent: true });

frames.forEach((frame, n) => {
  const boxes = found[n];
  if (!boxes) throw new Error("no measurements: is the film wrapped in <QaStage>?");
  if (process.env.QA_DEBUG) console.log(stamp(frame), boxes.map((b) => b.text.trim().slice(0, 30)).join(" | "));
  const px = pixels(`${out}/${frame}-bg.png`);
  const grey = [...execFileSync("ffmpeg", ["-v", "error", "-i", `${out}/${frame}-bg.png`, "-vf", "scale=27:-2:flags=area,format=gray", "-f", "rawvideo", "-"])].sort((p, q) => p - q); // tiny, so film grain averages out
  if (grey[Math.floor(grey.length * 0.99)] - grey[Math.floor(grey.length * 0.01)] < 6) flag(frame, "empty picture", "a flat colour behind the text: is this scene built?");
  if (opening.includes(frame)) {
    const p = pixels(`${out}/${frame}.png`), l = Array.from({ length: SW * SH }, (_, i) => 0.21 * p[i * 3] + 0.72 * p[i * 3 + 1] + 0.07 * p[i * 3 + 2]), m = l.reduce((a, v) => a + v, 0) / l.length;
    if (Math.sqrt(l.reduce((a, v) => a + (v - m) ** 2, 0) / l.length) < 4) flag(frame, "blank opening", "the first frames of a Short must not be black or blank");
    if (cfg.hook && !letters(boxes.filter((b) => !b.caption).map((b) => b.text).join("")).includes(letters(cfg.hook))) flag(frame, "hook text missing", `"${cfg.hook}" has to stand on the first picture`);
  }
  const moving = turning(frame), beat = beats.length && !moving ? beatAt(frame) : null;
  if (beat) {
    const said = boxes.filter((b) => b.caption), drawn = boxes.filter((b) => !b.caption && !b.credit), { layer, show = [] } = beat.text, names = (l) => l.map((b) => `"${b.text.trim().slice(0, 30)}"`).join(", ");
    if (layer === "caption" && drawn.length) flag(frame, "two text layers", `${beat.id} has the captions, but ${names(drawn)} stands in the picture as well`);
    if (layer === "label" && said.length) flag(frame, "two text layers", `${beat.id} has a label, but the captions run as well`);
    if (layer === "none" && said.length + drawn.length) flag(frame, "text", `${beat.id} has no text layer, but shows ${names([...said, ...drawn])}`);
    if (layer === "label" && frame >= beat.to - 8 - (beat.to === board.total ? board.loop ?? 0 : 0)) for (const t of show) if (!drawn.some((b) => squash(b.text).includes(squash(t)))) flag(frame, "label missing", `${beat.id} ends without "${t}" (faded, covered, or carried off the picture by the camera)`);
  }
  boxes.forEach((b, i) => {
    if (moving && !b.caption) return; // on its way out or in
    const name = `"${b.text.trim().slice(0, 40)}"`;
    if (b.x < 4 || b.y < 4 || b.x + b.w > W - 4 || b.y + b.h > H - 4) flag(frame, "clipped", name);
    const z = zone, split = z ? z.captions : bandTop;
    if (z && (b.x < z.x[0] || b.x + b.w > z.x[1] || b.y < z.y[0] || b.y + b.h > z.y[1])) flag(frame, "outside safe zone", `${name} x ${Math.round(b.x)}-${Math.round(b.x + b.w)}, y ${Math.round(b.y)}-${Math.round(b.y + b.h)}`);
    if (!b.caption && b.y + b.h > split) flag(frame, "in caption band", name);
    if (b.caption && b.y < split) flag(frame, "caption outside band", name);
    for (const c of boxes.slice(i + 1)) {
      const ox = Math.min(b.x + b.w, c.x + c.w) - Math.max(b.x, c.x), oy = Math.min(b.y + b.h, c.y + c.h) - Math.max(b.y, c.y);
      if (!b.stamp && !c.stamp && !moving && ox > 6 && oy > 0.15 * Math.min(b.h, c.h)) flag(frame, "overlap", `${name} and "${c.text.trim().slice(0, 40)}"`);
    }
    const ink = lum(...rgb(b.color));
    let worst = b.stroke ? ratio(ink, lum(...rgb(b.stroke))) : 0;
    if (!b.stroke) {
      const k = SW / W, all = [];
      for (let y = Math.max(0, Math.floor(b.y * k)); y < Math.min(SH, Math.ceil((b.y + b.h) * k)); y++)
        for (let x = Math.max(0, Math.floor(b.x * k)); x < Math.min(SW, Math.ceil((b.x + b.w) * k)); x++) all.push(ratio(ink, lum(...px.subarray((y * SW + x) * 3, (y * SW + x) * 3 + 3))));
      worst = all.sort((p, q) => p - q)[Math.floor(all.length * 0.1)] ?? 99; // the busiest tenth of the background
    }
    if (!b.stamp && worst < 3) flag(frame, "low contrast", `${name} ${worst.toFixed(1)}:1 (needs 3:1)`);
  });
  for (const c of cfg.checks ?? []) if (c.frame === frame && !boxes.some((b) => !b.caption && b.text.replace(/\s+/g, "").includes(c.show.replace(/\s+/g, "")))) flag(frame, "trails voice", `"${c.show}" not on screen when "${c.say}" ends`);
});

const FONT = process.platform === "win32" ? "C\\:/Windows/Fonts/arialbd.ttf" : "/System/Library/Fonts/Helvetica.ttc";
const esc = (s) => s.replace(/[:'\\%,]/g, " ");
for (let s = 0; s * 24 < frames.length; s++) {
  const part = frames.slice(s * 24, s * 24 + 24);
  const fc = part.map((f, i) => {
    const bad = problems.some((p) => p.frame === f);
    return `[${i}]scale=200:-2,pad=iw+8:ih+48:4:44:${bad ? "0xB00020" : "0x202020"},drawtext=fontfile='${FONT}':text='${stamp(f).replace(":", "\\:")}':x=6:y=3:fontsize=20:fontcolor=white,drawtext=fontfile='${FONT}':text='${esc(marks.get(f).filter(Boolean).join(" ")).slice(0, 26)}':x=6:y=26:fontsize=13:fontcolor=white[t${i}]`;
  });
  const cols = Math.min(8, part.length), cw = 208, ch = Math.round((200 * H) / W / 2) * 2 + 48;
  fc.push(part.length > 1 ? `${part.map((_, i) => `[t${i}]`).join("")}xstack=inputs=${part.length}:fill=black:layout=${part.map((_, i) => `${(i % cols) * cw}_${Math.floor(i / cols) * ch}`).join("|")}[o]` : "[t0]null[o]");
  execFileSync("ffmpeg", ["-v", "error", "-y", ...part.flatMap((f) => ["-i", `${out}/${f}.png`]), "-filter_complex", fc.join(";"), "-map", "[o]", "-frames:v", "1", `${out}/sheet-${s + 1}.png`]);
}
problems.sort((a, b) => (a.frame ?? -1) - (b.frame ?? -1));
writeFileSync(`${out}/report.json`, JSON.stringify(problems, null, 1));
// read by scripts/upload_youtube.py, which refuses any film without a pass
if (!cfg.range) writeFileSync(`${out}/pass.json`, JSON.stringify({ passed: problems.length === 0, width: W, height: H, fps, frames: total, sheets: Math.ceil(frames.length / 24) }));
for (const p of problems) console.log(`${p.time.padStart(7)}  ${p.kind.padEnd(20)} ${p.text}`);
console.log(problems.length ? `\nBLOCKED: ${problems.length} problems in ${frames.length} frames. Sheets: ${out}/sheet-*.png` : `\nPASS: ${frames.length} frames. Now look at ${out}/sheet-*.png against the storyboard.`);
process.exit(problems.length ? 1 : 0);
