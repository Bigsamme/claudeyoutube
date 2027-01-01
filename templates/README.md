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
| `Captions.tsx` | Shorts-style word-by-word captions, spoken word highlighted, another voice's words in light blue (see `kola/scripts/timing.mjs` for the word frames) | `words`, `top`, `size`, `accent`, `box` {left, width} px (keep inside a platform safe area; from a film pass `captionBox` to `Film`, and set `zone` in qa.json) |
| `Evidence.tsx` | `Evidence`: a real photo or clip as proof in the StrataCurious container: dark-slate frame (#181B22) over its own dimmed blur, light grain and vignette (from the film's lens if it has one), slow Ken Burns zoom (100% to 108% by itself), source badge in the corner ("REAL PHOTO, 1929"); vertical and 16:9, captions stay free. `QuoteTag`: name plate with moving bars while another voice speaks. Pictures and `real.json` come from `scripts/fetch_archival_media.py`, voices from the `[voice_role: ...]` tags in script.txt (`night1/pipeline/roles.py`); example: `Proof` in `night1/tunguska30/src/scenes.tsx` | `m`, `label`, `note`, `n`, `from`/`to` {x, y, z}, `moveAt`, `box`, `corner`, `start`, `rate`; `words`, `by`, `who`, `note`, `start`, `at`, `y` |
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
| `cues.ts` | `makeCues(timing)`: `cue(scene, phrase)` / `cueEnd` = frame a phrase starts or ends, from `timing.json` | `timing` |
| `Film.tsx` | `Film` (scenes, captions, QA stage in one wrapper; with `board` also handoffs, one text layer per beat and one lens), `Plate` (Blender clip with a drawn fallback), `CaptionShade` | `timing`, `scenes`, `over`; `board`, `spots`, `lens` |
| `storyboard.ts` | Types and camera path of `src/storyboard.json` (made by `night1/pipeline/continuity.py`): `beatAt`, `route`, `follow`. Same rules as `blender/rig.py`: change both together | `Board`, `World` |
| `Rig.tsx` | **One camera for a whole act.** `Rig` + `Layer`: a drawn 2.5D world, moved from anchor to anchor by the storyboard, with parallax and constant line width at any zoom. `track`: where a point of a Blender set stands on screen. `Label`: the beat's own words, `useBeat`: the running beat | `world` (anchors: `x`, `y`, `z` = pixels per unit), `ease`; `dz` |
| `Handoff.tsx` | How one act becomes the next on a shared anchor: scale-through, whip pan, anchor lock. `Film` calls it by itself | `spots`, `rigSpots(board, worlds)` |
| `Scale.tsx` | Comparisons inside the scene, at true size on its own ground: `Ghost` (pale silhouette that builds up), `Ruler` (height or depth), `Footprint` (city or lake outline), `Level` (dashed line at a height), `Marks` (their svg) | `at` (`cam.at("anchor")` or `track(...)`), `h`, `len`, `t` 0..1 |
| `MapDive.tsx` | **From the whole globe to the true spot in one camera move**, real satellite pictures from `scripts/fetch_map.py`; `geoPath` draws routes and areas on the true place | `map`, `mapPlace(map, W)` = stations for the `Rig` |
| `Fluid.tsx` | Water, lava or sand that really flows, computed by `night1/pipeline/sim.mjs`; `solidPath` draws the rock around it | `sim`, `start`, `rate`, `look` |
| `Versus.tsx` | The wrong guess and the truth under one camera, an edge sweeps across | `guess`, `truth`, `t` |
| `Lineup.tsx` | Things everybody knows in a row at true size (person to Burj Khalifa), camera pulls back; add the subject as an own entry | `lineup([...])` gives `row` and `world`, `at` |
| `PhotoBoard.tsx` | Several real pictures as prints on a desk, one camera travels along an amber thread | `prints`, `boardWorld(prints)`, `thread`, `t` |
| `Pov.tsx` | You are there: `Handheld` shake, `Torch` in the dark, `Visor` (diving mask, goggles, frost, rising water) | `amount`, `jolts`; `x`, `y`, `on`; `kind`, `k` |
| `Instruments.tsx` | `Seismograph` with `quake` signals, `Sonar` or radar screen | `signal`, `now`; `things` |
| `Lens.tsx` | One lens for all media: locked colour temperature per medium, highlight roll-off, vignette, micro-grain (numbers in `grade.json`, shared with `grade.py` for clips that never go through Remotion) | `look` (`LensLook`) |
| `Gauge.tsx` | `DepthAxis`: depth or height rail without a box, its marks lie at the true place in the scene and run past as the camera falls. `Projection`: a known thing as a ghost at true size with an amber bracket for what is left. Example: `out/staging/remotion_upgrade/test` | `at(value)`, `to`, `value`, `unit`; `foot`, `h`, `of`, `t` |
| `Transitions.tsx` | Other looks for a handoff on a shared anchor: `blurSlide`, `crossZoom`, `zoomInOut` (`<Film turns={{ proof: "crossZoom" }}>`); also as presentations for a `TransitionSeries` | `focus`, `axis` |
| `EarthCut.tsx` | True-scale section through the Earth, `depthR(km)` gives the radius of a depth | see file |
| `JourneyGauge.tsx` | Side ruler that tracks a long journey (16:9) | see file |
| `Person.tsx` | The traveller in the orange jacket, posable | see file |
| `ocean/water.tsx` | Side view of the sea inside a `Rig`: `Sea` (bright to black by depth), `Snow`, `Sky` (noon to midnight), `Waves` | `deep` 0..1, `glow`, `rays`; `y` of the surface, `phase` |
| `ocean/kit.tsx` | `Ground` (hill-shaded sea floor or land from above), marine `Snow`, small people `Fig`/`someone(i)`, `smooth` paths | `look` (`Relief`), `x`, `y`, `ww` |
| `PosedMan.tsx` | A person in side view, posed by hips, hands and feet; `mixPose` blends two poses (sit, crawl, climb) | `who` (`Look`), `pose` (`Pose`), `blink`, `hold` |
| `shorts/scene.tsx` | **Start here for a Short.** `Shot` (timed beat with cut, iris, slide or zoom entry), `T` (outlined pop-in text), `Chip`, `Dim` (measuring line), `Arrow`, `Sun`, `Steam`, `Man`, `Clip`, `wave` | `a`, `b`, `enter`; `x`, `y`, `at`, `out` |
| `shorts/Tub.tsx` | Bathtub that fills or drains with tap, rain and heat, plus a tipping `Balance` | `level` 0..1, `tap`, `heat`, `rain` |
| `shorts/crystal.tsx` | `Beam`/`Cluster` crystals, `Thermo`, `Facets` rock wall, `Cavern` section, `Finger`, `Bubbles`, `Motes`, `Flash` | `tone`, `seed`, `t` 0..1 |
| `shorts/globe.tsx` | `Globe` with clouds and spreading rings, `aeqd` map projection + `coast` for real coastlines anywhere, `RingWipe`, `Rose`, `Stars`, `Man` | `yaw`, `pitch`, `rings`; view `c`, `k`, `rot` |
| `shorts/volcano.tsx` | `Ash` column, `Mount`, `Palm`, `SeaLines`, `Dial` (brass gauge that can crack), `Sparks`, `PushUp`/`FlyIn` transitions | `f`, `ang`, `crack` |
| `shorts/lake.tsx` | Lake cross-section (`Section`) by day, dusk or morning, `Cliff`, `Bottle`, `Bubbles`, `Puff`, `Mist`, `MistWipe`, `NightSky`, `Hut`, `Tree` | `look`, `t`, `gasTop` |
| `shorts/atoms.tsx` | Atoms and neutrons (`Core`, `Neutron`, `Ball`), `Boulder`, rock `Layers`, `Gauge` tube, `Lens`, `Cross` | see file |
| `shorts/AfricaMap.tsx` | Africa zooming to Cameroon with a pin (change the outline and pin for another country) | `zoom`, `pin`, `lit` |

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
| `orbit_kit.py` | Photographic Earth with atmosphere, navy space, detailed GPS satellite, gold foil, solar cells. Example shots (satellite over the horizon, gravity well) are on the GitHub branch `mac-gps-and-pc-merge`, `gps/blender/` | `Earth(coll, R, sun, center)`, `Sky(sc, sun)`, `satellite(coll)` |
| `earth_bake.py` | Paints that Earth from any side with no downloads. First run takes minutes, then it is cached | `bake(center, half, size, sun, storms)` |
| `atomic_clock.py` | Worked example: warm glass and gold macro, with bolts, threads, coils, noise-free glass, a travelling band of light and room for text on the left | env `OUT`, `FRAMES`, `PREVIEW`, `TRACK` |
| `rig.py` | **One camera for a whole act**, moved from anchor to anchor by the storyboard while set and light stay; writes the camera path for `track` in `remotion/Rig.tsx`. Example: `night1/example/blender/evidence.py` | `Act(film, scene, {anchor: Hold(look, dist, az, up, fov, roll)})`, `.animate(cam, update)` |
| `lookdev.py` | **Look-dev library**: layered rock with cracks, worn edges and dirt, hot rock, worn metal, cut-open ground, scattered stones or things, ruler and ghost, appended from `assets/blender/strata_lookdev_base.blend`. Checks itself in every new Blender version (`-- check`). About 1.5 s a frame in EEVEE when rock fills the picture. `lookdev_sheet.py` shows all of it | `use()`, `terrain`, `scatter`, `edges`, `ruler`, `ghost`, `setin` |
| `assets.py` | **Imported 3D assets, Mixamo animations & Poly Haven HDRIs** (`.glb`/`.gltf`/`.fbx`/`.blend`/`.exr`/`.hdr`), zero add-ons, `--factory-startup` safe. Auto-grounds bottom-center to `z=0`, aligns forward axis to `+Y`, scales uniformly to exact metric `height`/`length`/`width`, drives NLA animation clips through `sc.frame_set(f)`, and logs CC-BY credits to `assets_3d.json` (`scripts/fetch_3d_asset.py` fetches & registers assets in `assets/blender/manifest.json`) | `load(name, height, length, at, yaw, style)`, `play(handle, clip, start, speed, loop)`, `hdri(sc, name, strength, yaw)`, `write_credits(film)` |
| `terrain.py` | **The real relief of a real place** wearing its satellite picture (heights and colours from `scripts/fetch_map.py --terrain`), haze, sun, water levels; example `night1/methods/blender/land.py` | `Terrain(folder, tall, sun, fog, clear)`, `t.cam`, `t.z(x, y)`, `t.water(metres)` |
| `deepsea.py` | The bathyscaphe `Trieste` in true size with lamps and a cracking window, a black `Deep` sea set with lamp beams, and `Marine` snow that streams past (examples: `night1/trieste/blender/`) | `.root`, `.lamps(0..1)`, `.crack(0..1)`; `Deep(fog, up, k, exposure)` |
| `extras.py` | `struts`, `box`, `merge` (fast meshes), `fog` (haze by distance), `bloom` for Blender 4.x and 5.0 | see the top of the file |
| `lighthouse/` | Storm-coast set. `island.py`: sea, cliffs, lighthouse with beam, steamer, breaking wave. `house.py`: gate, hearth, clock, bunks, Fresnel lens, coat. `plate.sh` turns a shot into a clip | env `SHOT`, `OUT`, `FRAMES`, `PREVIEW` (size fraction, e.g. 0.25), `SPP`, `ANCHORS` (exports screen positions) |
| `shots/` | Whole finished EEVEE shots, ready to restage: `lift_cage` (falling mine cage, two angles), `mine_tunnel` (thermal heat, then racing frost), `microbe` (glowing bacterium, uranium grain, particles), `cutaway_planets` (Mars with a cut wedge, Europa) | env `OUT`, `FRAMES`, `TOTAL`, `SPP`, `PREVIEW`; cue frames are listed at the top of each file |
| `sets/cavelib.py` | Crystal cave, dry, white-lit or flooded, with walking cavers | `Cave(look)`, `level(z)`, `view(...)` |
| `sets/kraklib.py` | Volcano island: sky, sea with shock ring, gullied cone, ash clouds, flying rocks, shock dome | see the top of the file |
| `sets/world.py` | Crater lake with a valley, trees, houses, soft gas clouds (`Puffs`) and a gas `River`, day or night | `world(day)` |
| `sets/gorgelib.py` + `medlib.py` | Banded cliffs and a rushing white-water torrent; `medlib.Land` needs terrain made by `night1/medsea/blender/gen.mjs` | see the top of each file |
| `sets/sealib.py` | Murky deep water with a sunken destroyer, a two-chamber research submarine with crew, snapping cables, drifting particles (EEVEE, under 1 s a frame at half size) | `Set(fog, k)`, `sub(s, lamps, inside)`, `wreck(s)`, `Cable`, `Snow`; run from the repo root |
| `sets/taiga.py` | Endless conifer forest with a river, flattened outward by a blast from above: trees lose their branches and fall away from the middle, bare trunks stay up inside `core`; dust front, flash, a cold "years later" look, small explorers (EEVEE, about 0.6 s a frame at full size) | `Taiga(cold, R, step, fat, core)`, `.blast(t, r0, v)`, `.dust()` + `.front()`, `.flash(k)`, `Explorer`; five shots in `night1/tunguska30/blender/` |

On light backdrops, glow, rings and the hero light wash out to white. Use lit objects and shadow there instead, and raise `env_power` to about 3.

## qa/

`node templates/qa/qa.mjs <video>/qa.json`: blocking check before every final render (empty scenes, clipped and overlapping text, caption band, contrast, numbers against the voice; with a storyboard also one text layer per beat) plus a timestamped contact sheet. Copy `kola/qa.json` as a starting point; the options are explained at the top of the script.
For a platform-specific box, add `"zone": { "x": [48, 888], "y": [288, 1248], "captions": 1095 }` to qa.json: all text must stay inside it, and captions sit below `captions`.

## audio/

| File | What it gives you |
|---|---|
| `voice_timing.py` | ElevenLabs word timestamps to frame cues: `Voice(audio, words).cue("phrase")` |
| `synth.mjs` | Synthesized pads, booms, risers, whooshes, chirps, and `hush` (silence before a twist); `mixVoice` ducks the bed under the voice at -14 LUFS (`levelled: true` when `night1/pipeline/loudness.py` has already evened out every voice clip) |

## Worked examples (`showcase/`)

`showcase/render.sh` queues five finished stills. Copy from them: sunlit ocean with a fish school (`blender/01_ocean.py`), watch macro (`02_watch.py`), radial daylight chart for any latitude (`src/Daylight.tsx`), engine cutaway with labels locked to 3D points (`04_engine.py` + `src/Engine.tsx`), volcano with type behind the ash and lightning (`05_volcano.py` + `src/Volcano.tsx`).
In Cycles, never name a mesh attribute `heat`: it is reserved and gets ignored.

`showcase/films.sh` queues 20-second films of the same five. Reusable motion in them: `kit.animate` (resumable frame loop, sample count from `SPP`), `kit.Clock` (move any shader over time), `kit.path` (smooth camera keys); a school that parts round a swimmer (`film/01_ocean.py`), a ticking gear train and breathing hairspring (`film/02_watch.py`), shells that peel open with per-frame label anchors (`film/04_engine.py`), a rising ash column, flowing lava and spark fountain (`film/05_volcano.py`). `showcase/sound.mjs` scores them.

## See them

`./render-queue.sh test templates/demo/index.tsx Ocean public 40 105 148` (also `Night`, `Studio`, `Leaf`) renders everything in `remotion/`.
`blender -b --factory-startup -P templates/demo/blender_demo.py -- --out DIR --frames 30,73,95` renders the 3D set (`BG=#CFE6F2` for a light one).
`npx remotion studio templates/demo/explainer.tsx` shows everything in `explainer/`.
Add new pieces to a demo and a row here.

## Thumbnails

`scripts/thumbnail_art.py` draws a clickable thumbnail (16:9 or 9:16) from a small `thumb.json`: one or two pictures, up to five heavy words, optional arrow, and checks it against `CLAUDE.md` section 9. Example: `night1/trieste/thumb.json`; Blender stills made for it: `night1/trieste/blender/thumb.py`.
