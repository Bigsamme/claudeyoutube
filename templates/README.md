# Templates

Reusable pieces from finished videos. Check here before building a scene. Props and parameters are documented in a comment above each piece.
Import into a video, or copy the file if it needs changing. Sizes assume 1080x1920 at 30 fps, except `explainer/`, which is 1920x1080.

**Colours are never fixed.** Wrap each scene in `ThemeContext.Provider` with `makeTheme({ bg, accent })`, where `bg` is the average colour behind the text. Ink, accent and chart colours are then adjusted to stay readable on it.

## remotion/

| File | What it gives you | Main props |
|---|---|---|
| `theme.ts` | Readable overlay colours for any backdrop | `bg`, `accent`, optional `soft`, `ink` |
| `fonts.ts` | Instrument Serif headlines + Inter 600 callouts | |
| `Type.tsx` | `Line` (word-by-word headline), `Tag` (uppercase callout), `Counter` (big number) | `text`, `top`, `size`, `at` (cue frames), `out` |
| `Hud.tsx` | `TimelineRuler`, `PulseTicks`, `Reticle`, `DimensionLine`, `Leader` (label line), `Hyperflight` (speed-streak transition), `Shade` | frames and screen positions |
| `Charts.tsx` | `Meter`, `LogRangeBar`, `SweepWave`, `EventRaster`, `HeartMonitor` | `y`, `left`, `width`, data, `t` = 0..1 drawn |
| `Captions.tsx` | Shorts-style word-by-word captions, spoken word highlighted (see `kola/scripts/timing.mjs` for the word frames) | `words`, `top`, `size`, `accent`, `box` {left, width} px (keep inside a platform safe area; from a film pass `captionBox` to `Film`, and set `safe` in qa.json) |
| `SafeZone.tsx` | `safeZone`/`useSafeZone` (caption band and content bounds), `CaptionBand`, `QaStage` (wrap every film in it so the QA gate can read it) | `width`, `height` |
| `DepthGauge.tsx` | Slim progress/depth strip in the top safe area for the whole film, light or dark per scene | `keys`, `skins`, `max`, `label`, `unit`, `unknownAt` |
| `Callouts.tsx` | `Panel` + `PanelText` (pop-in card that stays readable on any picture), `Brackets` (target brackets that snap onto a subject) | `at`, `out`, position, size, `light`, `accent` |
| `CaseFile.tsx` | `Chip`: typewriter case-file label on a dark strip, readable on any shot; `SAFE` box for vertical films | `x`, `y`, `at`, `out`, `size`, `color`, `center`, `k` (grey lead word) |
| `Strata.tsx` | `Rock` (painted layered rock face), `Fracture` (glowing water-filled crack) | `palette`, `band`, `contrast`, `seed`; `id`, `f`, `lit` |
| `Landmarks.tsx` | `Burj`, `Eiffel` silhouettes for true-to-scale comparisons | `H` (px), `w` |
| `CrumbleText.tsx` | Words break into particles pulled into a point | `lines`, `target`, `size` |
| `ParticleStage.tsx` | three.js stage + fast particle cloud | `camZ`, `count`, `update(i, p)` |
| `Smoke.tsx` | Soft drifting texture over flat backdrops | `strength` |
| `Grain.tsx` | Film grain, last layer | |
| `math.ts` | `ramp`, `springAt`, `hit`, `hits`, seeded `rnd` | |

## explainer/ (1920x1080, from the GPS film)

Line-drawn science explainer set. Wrap scenes in `Scene {from, to, pal, backdrop}` and every piece picks up the palette.

| File | What it gives you | Main props |
|---|---|---|
| `palettes.ts` | Four contrast-checked worlds: `SLATE` (city), `ORBIT` (space), `PAPER` (maths), `STUDIO` (warm engineering) | |
| `ui.tsx` | `Scene`, `Text`, `Label`, `ChapterTitle`, `BlueDot`, `Sat`, `Phone`, `Dial` (clock with error wedge), `Plot` (drift chart), `Plate` (video backdrop) | `at`/`out` frames, `turn`, `sweep`, `data`, `t` |
| `geo.tsx`, `land.ts` | True-scale orbital 3D as SVG: `Globe`, `WireSphere`, `Ring`, `satAt`, `crossSpheres`, `crossThree` | `cam {yaw, pitch, scale, cx, cy, target}`, kilometres |
| `FourSpheres.tsx` | Trilateration: four real-range spheres closing on one point, from orbit to close-up | `error` (km), `zoom`, `turn`, `slices` |
| `GapFigure.tsx` | The same problem straight down at the ground: lines that miss, and the gap between them | `b` (clock error, km), `show`, `scale`, `gap` |
| `City.tsx` | Street map with traffic that zooms smoothly from one street to the whole region; `MapCard` for text on it | `cam {x, y, scale}` (px per metre) |
| `Parts.tsx` | `Switch` (brass toggle), `Digits` (counting numbers that do not shimmer), `HArrow`, `integrate` (clock hands that change speed smoothly) | |
| `Iris.tsx` | Chapter transition: a dot opens onto the next chapter | `prev`, `prevFrames` |

More to copy from `gps/src/chapters/`: storm with a true-speed sound ring, zoom across powers of ten, code matching, signal out of noise (`ch1/`), light clock, block stack that becomes a bar chart (`ch4/`), street section with reflected signals, ionosphere, 31-satellite constellation (`ch5/`).

## blender/ (4.2, EEVEE Next)

| File | What it gives you | Main parameters |
|---|---|---|
| `core.py` | `Stage`: lights, camera, glow, bloom, dust; `Particles`; materials | `Stage(bg, env, env_power, grain)` |
| `flight.py` | `Flight`: one unbroken camera move through several sets, filaments, on-screen positions exported for overlays | `stops`, `sets`, `hop`, `events` |
| `critters.py` | `Bat`, `Moth` (flapping), `Waves` (expanding wavefronts) | `update(f, rate, amp, glow)`, `pose(loc, rot, scale)` |
| `kit.py` | Product-style builds: softbox lighting, depth-of-field camera, gears, plates, turned and lofted shapes, metal/enamel materials (EEVEE or Cycles) | `setup(engine, samples, look, exposure, transparent)`, `animate(update, total)`; env `PREVIEW=0.5` for quick drafts |
| `orbit_kit.py` | Photographic Earth with atmosphere, navy space, detailed GPS satellite, gold foil, solar cells. Examples: `gps/blender/shot_a.py` (satellite over the horizon), `shot_c.py` (gravity well grid) | `Earth(coll, R, sun, center)`, `Sky(sc, sun)`, `satellite(coll)` |
| `earth_bake.py` | Paints that Earth from any side with no downloads. First run takes minutes, then it is cached | `bake(center, half, size, sun, storms)` |
| `atomic_clock.py` | Worked example: warm glass and gold macro, with bolts, threads, coils, noise-free glass, a travelling band of light and room for text on the left | env `OUT`, `FRAMES`, `PREVIEW`, `TRACK` |
| `extras.py` | `struts`, `box`, `merge` (fast meshes), `fog` (haze by distance), `bloom` for Blender 4.x and 5.0 | see the top of the file |
| `lighthouse/` | Storm-coast set. `island.py`: sea, cliffs, lighthouse with beam, steamer, breaking wave. `house.py`: gate, hearth, clock, bunks, Fresnel lens, coat. `plate.sh` turns a shot into a clip | env `SHOT`, `OUT`, `FRAMES`, `PREVIEW` (size fraction, e.g. 0.25), `SPP`, `ANCHORS` (exports screen positions) |
| `shots/` | Whole finished EEVEE shots, ready to restage: `lift_cage` (falling mine cage, two angles), `mine_tunnel` (thermal heat, then racing frost), `microbe` (glowing bacterium, uranium grain, particles), `cutaway_planets` (Mars with a cut wedge, Europa) | env `OUT`, `FRAMES`, `TOTAL`, `SPP`, `PREVIEW`; cue frames are listed at the top of each file |

On light backdrops, glow, rings and the hero light wash out to white. Use lit objects and shadow there instead, and raise `env_power` to about 3.

## qa/

`node templates/qa/qa.mjs <video>/qa.json`: blocking check before every final render (empty scenes, clipped and overlapping text, caption band, contrast, numbers against the voice) plus a timestamped contact sheet. Copy `mponeng/qa.json` as a starting point; the options are explained at the top of the script.

`verify_mp4_example.py`: measures a finished MP4 (loudness, true peak, first 0.1 s, black and frozen picture, voice alignment, repeated words) and writes `qa_report.json`. Copy it into a film and adjust its paths.

## audio/

| File | What it gives you |
|---|---|
| `voice_timing.py` | ElevenLabs word timestamps to frame cues: `Voice(audio, words).cue("phrase")` |
| `synth.mjs` | Synthesized pads, booms, risers, chirps; `mixVoice` ducks the bed under the voice at -14 LUFS |

## Worked examples (`showcase/`)

`showcase/render.sh` queues five finished stills. Copy from them: sunlit ocean with a fish school (`blender/01_ocean.py`), watch macro (`02_watch.py`), radial daylight chart for any latitude (`src/Daylight.tsx`), engine cutaway with labels locked to 3D points (`04_engine.py` + `src/Engine.tsx`), volcano with type behind the ash and lightning (`05_volcano.py` + `src/Volcano.tsx`).
In Cycles, never name a mesh attribute `heat`: it is reserved and gets ignored.

`showcase/films.sh` queues 20-second films of the same five. Reusable motion in them: `kit.animate` (resumable frame loop, sample count from `SPP`), `kit.Clock` (move any shader over time), `kit.path` (smooth camera keys); a school that parts round a swimmer (`film/01_ocean.py`), a ticking gear train and breathing hairspring (`film/02_watch.py`), shells that peel open with per-frame label anchors (`film/04_engine.py`), a rising ash column, flowing lava and spark fountain (`film/05_volcano.py`). `showcase/sound.mjs` scores them.

## See them

`./render-queue.sh test templates/demo/index.tsx Ocean public 40 105 148` (also `Night`, `Studio`, `Leaf`) renders everything in `remotion/`.
`blender -b --factory-startup -P templates/demo/blender_demo.py -- --out DIR --frames 30,73,95` renders the 3D set (`BG=#CFE6F2` for a light one).
`npx remotion studio templates/demo/explainer.tsx` shows everything in `explainer/`.
Add new pieces to a demo and a row here.
