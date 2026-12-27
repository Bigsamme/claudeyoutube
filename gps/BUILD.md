# Build brief for every chapter and shot

Read first: `CLAUDE.md`, `gps/STORYBOARD.md` (your scenes, backdrops, timings), `gps/script.md` (the words), then the kit: `gps/src/kit/ui.tsx`, `geo.tsx`, `Map.tsx`, `palettes.ts`, `timing.ts`. Also `templates/README.md`: check for a fitting piece before writing one.
Script, voice and timing are locked. Never edit `script.md`, `timing.json`, the kit, `Film.tsx`, `index.tsx`, `render-queue.sh`, another chapter, or anything under `templates/`. If the kit lacks something, build it inside your own file(s). Do not commit, push, install packages, download anything, or start or change the render queue (it is busy with other work). Work on your own; do not start other agents.

## Chapters (Remotion)
- Your file is `gps/src/chapters/<Name>.tsx`, exporting `<Name>`. Bigger pieces may go in `gps/src/chapters/<name>/…`. All frames are on the chapter's clock, no nested offsets.
- Take every time from the voice: `const { cue, end } = cues("ch2")` at module level, then `cue("giant sphere")`. Something visible should change with nearly every sentence, landing on the word that names it (about 2 to 4 frames early). Never leave the picture still for more than about 3 seconds: let clocks tick, satellites drift, cameras ease.
- Frames 0-22 are uncovered by an iris from the centre (the Film does it), and frame 0 to about 92 carries `ChapterTitle` over your first scene's real picture, kept calm behind the type. End each chapter on a settled picture that fades nothing out; the next iris opens over your last frame at the centre.
- Exact physics and honest scale where stated. Say so on screen when something is exaggerated ("not to scale").
- Few words on screen. The voice explains; the picture shows. Labels name things, numbers appear when spoken. Do not caption the narration. Sentence case, no all caps, no em dashes. Units as "km", "m", "ns", "µs per day".
- Type: `Text` (serif) for headlines and big numbers, `Label` (sans) for names. Minimum 30 px, 64+ for key numbers. Keep text 60 px from every edge, never over busy detail, never touching other marks. Use palette colours (all are checked for contrast on their own `bg`; do not place them on other colours without checking).
- Composition: one clear subject per scene, large, filling the frame well; no rows of identical cards, no decorative HUD. Reticles or brackets only when they point at something. Move the camera or transform the picture between ideas instead of cutting where you can.
- Motion: ease in and out, no bouncing text, no linear slides. Deterministic only: `useCurrentFrame()`, `random(seed)`; no CSS animation, `Math.random` or `Date`.
- Speed matters: this renders 18,000 frames. Aim for under 150 ms a frame: a few hundred SVG nodes, no large blurs or filters, no canvas or WebGL.
- Blender footage: `<Plate src="gps/shot_a.mp4" at={..} start={..} frames={..} />`. Files there now are flat-colour stand-ins with the right length; the real ones come later. Follow objects with `gps/src/anchors/a.json` (`{ sat: [[x, y], ...], earth: ... }`, one pair per source frame, stand-in values now, real ones later, same names). Text over a plate goes in the zones the storyboard notes below, inside a Scene with `backdrop={null}` and the matching palette.
- Clip anything map-like to its box (`<clipPath>` or an `overflow: hidden` div).

### Plate layouts (1920x1080)
- **A** orbit, 900 frames. 0-440: satellite crosses above the sunlit horizon; text zone x 110-800, y 90-420. 440-900: satellite large in the right half; text zone x 110-860, y 90-760. Anchors `sat`, `earth`.
- **B** atomic clock, 760 frames. Text zone x 110-820 all through (frames 0-99 carry the chapter title there). Glass rubidium cell glows around x 1250-1450. Anchors `cell`, `lamp`, `cavity`.
- **C** gravity well, 700 frames. Earth low in the middle of the dip, satellite high on the rim at the right. Text zone x 110-760, y 90-420. Anchors `earth`, `surface`, `sat`.

### Check your work
`gps/scripts/test.sh stills ch2 OUT_DIR 60 150 300 …` renders frames in seconds and writes `OUT_DIR/ch2-sheet.png`; look at it with Read. `SCALE=1` with one or two frames for fine detail. Look at at least one frame for every spoken sentence, plus neighbours (for example 300, 304, 308) wherever something moves fast, and frames in the middle of transitions. Fix overlaps, clipping, dead space, low contrast, wrong timing. Then run `npx tsc --noEmit -p gps` and `npx eslint gps/src/chapters`, and fix anything in your files.
Report: what each scene shows, anything uncertain, and any piece worth keeping as a template (file and one line why). No need to repeat the brief.

## Blender shots
- `gps/blender/shot_x.py`, built on `templates/blender/kit.py` (`setup`, `camera`, `softbox`, `path`, `Clock`, `animate`), engine `EEVEE`. The kit defaults to 1080x1920: set `sc.render.resolution_x, resolution_y = 1920, 1080` after `setup`. See `showcase/film/*.py` for working examples, including how they import the kit.
- Frames: `OUT=dir FRAMES=0,200,440 PREVIEW=0.5 gps/scripts/test.sh blender gps/blender/shot_x.py`. Another render is using the GPU, so preview small and few, and never more than a couple of full-size frames.
- Budget: 4 seconds or less per full-size frame when the machine is free (judge from yours, which will be slower now). No flicker, no popping, no fireflies: check three neighbouring frames.
- With `TRACK=1` in the environment the script writes only the anchors file `gps/src/anchors/x.json` (screen x, y in 1920x1080 pixels for every frame) and exits.
- No downloads: everything procedural or from this project. `gps/src/kit/land.ts` has simplified coastlines as [lon, lat] polygons.
- Subtle, real-looking, well lit. Never a flat black frame: keep shadow side readable.
- `gps/frames/x/%04d.png` is where the queue will write the final frames; do not render them yourself.
