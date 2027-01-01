# Build brief for scene builders

Root: this repo. Read `CLAUDE.md` sections 4-6 first, then the storyboard rows of your scenes in `night1/<film>/script_storyboard.md`: it is the contract. Every row must really appear on screen, at its spoken word.
You may improve a weak visual idea; you may not drop one, change a fact or number, or edit the script, beats, timing or shared files (`templates/`, `film.tsx`, `night1/pipeline/`). If a shared piece is broken, work around it in your own file and say so at the end.

**You write only your own files** (named in your task). Other builders work beside you on other files.
**Never** commit, push, upload, publish, delete others' files, touch `secrets/`, or render whole films. Only stills and short tests.

## Quality bar

A paid-for explainer (think top science channels), not a slide deck. Per beat: a real drawn picture that moves, not a label on a gradient.
- Something always carries the picture: the camera on its way to the next anchor, a reveal, a ruler or route that grows. A shot may last as long as its thought (7-9 s), but it never stands still, and reveals land on the spoken word. Numbers finish counting by the END of the spoken number (`cueEnd`), objects land ON their word (start springs 2-6 frames before `cue`).
- Fill the frame. Depth: background, mid, foreground, soft shadows, light direction, gradients, texture, parallax, small secondary motion (dust, flicker, sway). Big shapes, one clear subject, strong silhouettes.
- One act is one world with one light and one camera (`CLAUDE.md` section 8, Continuity; worked example `night1/example/`). Transitions between beats: move the camera, morph, wipe or match-cut one thing into the next. Comparisons stand in the scene as ghosts, rulers and outlines, not on a card. Do not just fade cards in and out, and do not clear to an empty frame. The first frame of every scene must already show a full picture.
- Text on screen is short (1-4 words or a number with its unit), large (min 34 px at 1080p; headline numbers 90-180), and specific. No sentences: the captions carry the words. One text layer per beat, the captions or one label: the storyboard's Text layer column says which. No filler labels, no "Fig. 1", no lorem.
- Colour follows the scene's "look" row. No default dark charcoal. Use `makeTheme` or a solid chip/`Panel` behind text on busy pictures: contrast must be at least 3:1 against what is really behind it.
- People: in 2D Remotion use `Person` (the traveller in the orange jacket) or `PosedMan` so the film has one hero. In Blender 3D, **never build close-up procedural humans or hands from primitives**—load a rigged Mixamo character via `templates/blender/assets.py` (with `style="stylized_strata"` or `"silhouette"`), keep procedural figures as tiny distant scale dots, or show real archival photos (`Evidence`).

## Tools

- React components on frames: `useCurrentFrame()` starts at 0 in each scene. `cue(scene, "phrase")`, `cueEnd(scene, "phrase")`, `len(scene)` give frames inside the scene. Everything must be a pure function of the frame (use Remotion `random("seed")`, never Math.random; no CSS transitions, no useState animation).
- `templates/remotion/`: read `templates/README.md` and the comments in `math.ts` (`ramp`, `springAt`, `hit`, `clamp01`, `mix`, `TAU`), `Hud.tsx` (`Svg`, `Leader`, `DimensionLine`), `Type.tsx`, `Callouts.tsx` (`Panel`, `PanelText`, `Brackets`), `Charts.tsx`, `EarthCut.tsx` (true-scale Earth section, `depthR`), `Person.tsx`, `Strata.tsx` (`Rock`), `Landmarks.tsx`, `Film.tsx` (`Plate`, `CaptionShade`), `Rig.tsx` (`Rig`, `Layer`, `Label`, `track`), `Scale.tsx` (`Ghost`, `Ruler`, `Footprint`, `Level`), `ParticleStage.tsx`, `Smoke.tsx`. Some older ones assume 1080 px width: check before using on 16:9.
- Mostly SVG. Keep under about 1,500 nodes per frame and avoid large CSS/SVG blur filters and feTurbulence (they make the final render crawl); use gradients, and `useMemo` for generated geometry. Unique ids for gradients/clipPaths per scene.
- Heavy commands go through the slot script so the PC is never overloaded, and NEVER in the background twice:
  stills: `bash night1/pipeline/one.sh node night1/pipeline/stills.mjs ENTRY COMPOSITION PUBLIC_DIR OUT_DIR FRAME FRAME ...` -> `OUT_DIR/sheet.jpg` plus one jpeg per frame. Put OUT_DIR in `$(cygpath -m "$LOCALAPPDATA")/night1-frames/<your part>`. Ask for 9-18 frames per call. It bundles once per call, so batch frames.
  types: `npx tsc --noEmit -p .` (add `export PATH="$PATH:/c/Program Files/nodejs"` in Git Bash).
  QA gate on your part: write `night1/<film>/qa.<part>.json` with `"range": [from, to]` in film frames, then `bash night1/pipeline/one.sh node templates/qa/qa.mjs night1/<film>/qa.<part>.json`.
- LOOK at your sheets with Read, at least three rounds: full sheet, then single frames at full size for anything crowded. Check mid-animation frames too, not only settled ones. Fix overlaps, tiny things, empty areas, floating or cut-off parts, wrong anatomy, unreadable text.

## Safe areas

- 1920x1080 films: captions own y >= 950. Content (all text) x 115-1805, y 54-935. In scenes marked `gauge` in the storyboard the ruler sits at x > 1600: keep text and key subjects left of x 1560 there; pictures may run underneath.
- 1080x1920 films: captions own y >= 1574. Content x 65-1015, y 96-1555. The right 130 px between y 1000 and 1555 is where Shorts buttons sit: no important text there.
- Pictures should still fill the whole frame, including behind the captions.

## Done means

All rows of your part are built, types are clean, the QA gate passes on your range, you have looked at the sheets, and `qa.<part>.json` holds a `checks` entry (`{"say": "...", "show": "..."}`) for every number or name that must be on screen when it is spoken (`show` = exact on-screen text, in ONE text element; `from` = film frame to search from if the phrase repeats).
Final message: under 120 words. What is built, anything you changed from the storyboard, anything not solved, pieces worth moving to `templates/`.
