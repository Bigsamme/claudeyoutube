# Templates

Reusable pieces from finished videos. Check here before building a scene. Props and parameters are documented in a comment above each piece.
Import into a video, or copy the file if it needs changing. Sizes assume 1080x1920 at 30 fps.

**Colours are never fixed.** Wrap each scene in `ThemeContext.Provider` with `makeTheme({ bg, accent })`, where `bg` is the average colour behind the text. Ink, accent and chart colours are then adjusted to stay readable on it.

## remotion/

| File | What it gives you | Main props |
|---|---|---|
| `theme.ts` | Readable overlay colours for any backdrop | `bg`, `accent`, optional `soft`, `ink` |
| `fonts.ts` | Instrument Serif headlines + Inter 600 callouts | |
| `Type.tsx` | `Line` (word-by-word headline), `Tag` (uppercase callout), `Counter` (big number) | `text`, `top`, `size`, `at` (cue frames), `out` |
| `Hud.tsx` | `TimelineRuler`, `PulseTicks`, `Reticle`, `DimensionLine`, `Leader` (label line), `Hyperflight` (speed-streak transition), `Shade` | frames and screen positions |
| `Charts.tsx` | `Meter`, `LogRangeBar`, `SweepWave`, `EventRaster`, `HeartMonitor` | `y`, `left`, `width`, data, `t` = 0..1 drawn |
| `Captions.tsx` | Shorts-style word-by-word captions, spoken word highlighted (see `kola/scripts/timing.mjs` for the word frames) | `words`, `top`, `size`, `accent` |
| `SafeZone.tsx` | `safeZone`/`useSafeZone` (caption band and content bounds), `CaptionBand`, `QaStage` (wrap every film in it so the QA gate can read it) | `width`, `height` |
| `DepthGauge.tsx` | Slim progress/depth strip in the top safe area for the whole film, light or dark per scene | `keys`, `skins`, `max`, `label`, `unit`, `unknownAt` |
| `Callouts.tsx` | `Panel` + `PanelText` (pop-in card that stays readable on any picture), `Brackets` (target brackets that snap onto a subject) | `at`, `out`, position, size, `light`, `accent` |
| `Strata.tsx` | `Rock` (painted layered rock face), `Fracture` (glowing water-filled crack) | `palette`, `band`, `contrast`, `seed`; `id`, `f`, `lit` |
| `Landmarks.tsx` | `Burj`, `Eiffel` silhouettes for true-to-scale comparisons | `H` (px), `w` |
| `CrumbleText.tsx` | Words break into particles pulled into a point | `lines`, `target`, `size` |
| `ParticleStage.tsx` | three.js stage + fast particle cloud | `camZ`, `count`, `update(i, p)` |
| `Smoke.tsx` | Soft drifting texture over flat backdrops | `strength` |
| `Grain.tsx` | Film grain, last layer | |
| `math.ts` | `ramp`, `springAt`, `hit`, `hits`, seeded `rnd` | |
| `cues.ts` | `makeCues(timing)`: `cue(scene, phrase)` / `cueEnd` = frame a phrase starts or ends, from `timing.json` | `timing` |
| `Film.tsx` | `Film` (scenes, captions, QA stage in one wrapper), `Plate` (Blender clip with a drawn fallback), `CaptionShade` | `timing`, `scenes`, `over` |
| `EarthCut.tsx` | True-scale section through the Earth, `depthR(km)` gives the radius of a depth | see file |
| `JourneyGauge.tsx` | Side ruler that tracks a long journey (16:9) | see file |
| `Person.tsx` | The traveller in the orange jacket, posable | see file |
| `shorts/scene.tsx` | **Start here for a Short.** `Shot` (timed beat with cut, iris, slide or zoom entry), `T` (outlined pop-in text), `Chip`, `Dim` (measuring line), `Arrow`, `Sun`, `Steam`, `Man`, `Clip`, `wave` | `a`, `b`, `enter`; `x`, `y`, `at`, `out` |
| `shorts/Tub.tsx` | Bathtub that fills or drains with tap, rain and heat, plus a tipping `Balance` | `level` 0..1, `tap`, `heat`, `rain` |
| `shorts/crystal.tsx` | `Beam`/`Cluster` crystals, `Thermo`, `Facets` rock wall, `Cavern` section, `Finger`, `Bubbles`, `Motes`, `Flash` | `tone`, `seed`, `t` 0..1 |
| `shorts/globe.tsx` | `Globe` with clouds and spreading rings, `aeqd` map projection + `coast` for real coastlines anywhere, `RingWipe`, `Rose`, `Stars`, `Man` | `yaw`, `pitch`, `rings`; view `c`, `k`, `rot` |
| `shorts/volcano.tsx` | `Ash` column, `Mount`, `Palm`, `SeaLines`, `Dial` (brass gauge that can crack), `Sparks`, `PushUp`/`FlyIn` transitions | `f`, `ang`, `crack` |
| `shorts/lake.tsx` | Lake cross-section (`Section`) by day, dusk or morning, `Cliff`, `Bottle`, `Bubbles`, `Puff`, `Mist`, `MistWipe`, `NightSky`, `Hut`, `Tree` | `look`, `t`, `gasTop` |
| `shorts/atoms.tsx` | Atoms and neutrons (`Core`, `Neutron`, `Ball`), `Boulder`, rock `Layers`, `Gauge` tube, `Lens`, `Cross` | see file |
| `shorts/AfricaMap.tsx` | Africa zooming to Cameroon with a pin (change the outline and pin for another country) | `zoom`, `pin`, `lit` |

## blender/ (4.2, EEVEE Next)

| File | What it gives you | Main parameters |
|---|---|---|
| `core.py` | `Stage`: lights, camera, glow, bloom, dust; `Particles`; materials | `Stage(bg, env, env_power, grain)` |
| `flight.py` | `Flight`: one unbroken camera move through several sets, filaments, on-screen positions exported for overlays | `stops`, `sets`, `hop`, `events` |
| `critters.py` | `Bat`, `Moth` (flapping), `Waves` (expanding wavefronts) | `update(f, rate, amp, glow)`, `pose(loc, rot, scale)` |
| `kit.py` | Product-style builds: softbox lighting, depth-of-field camera, gears, plates, turned and lofted shapes, metal/enamel materials (EEVEE or Cycles) | `setup(engine, samples, look, exposure, transparent)`, `animate(update, total)`; env `PREVIEW=0.5` for quick drafts |
| `extras.py` | `struts`, `box`, `merge` (fast meshes), `fog` (haze by distance), `bloom` for Blender 4.x and 5.0 | see the top of the file |
| `shots/` | Whole finished EEVEE shots, ready to restage: `lift_cage` (falling mine cage, two angles), `mine_tunnel` (thermal heat, then racing frost), `microbe` (glowing bacterium, uranium grain, particles), `cutaway_planets` (Mars with a cut wedge, Europa) | env `OUT`, `FRAMES`, `TOTAL`, `SPP`, `PREVIEW`; cue frames are listed at the top of each file |
| `sets/cavelib.py` | Crystal cave, dry, white-lit or flooded, with walking cavers | `Cave(look)`, `level(z)`, `view(...)` |
| `sets/kraklib.py` | Volcano island: sky, sea with shock ring, gullied cone, ash clouds, flying rocks, shock dome | see the top of the file |
| `sets/world.py` | Crater lake with a valley, trees, houses, soft gas clouds (`Puffs`) and a gas `River`, day or night | `world(day)` |
| `sets/gorgelib.py` + `medlib.py` | Banded cliffs and a rushing white-water torrent; `medlib.Land` needs terrain made by `night1/medsea/blender/gen.mjs` | see the top of each file |

On light backdrops, glow, rings and the hero light wash out to white. Use lit objects and shadow there instead, and raise `env_power` to about 3.

## qa/

`node templates/qa/qa.mjs <video>/qa.json`: blocking check before every final render (clipped and overlapping text, caption band, contrast, numbers against the voice) plus a timestamped contact sheet. Copy `kola/qa.json` as a starting point; the options are explained at the top of the script.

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
Add new pieces to a demo and a row here.
