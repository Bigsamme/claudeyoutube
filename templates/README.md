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
| `CrumbleText.tsx` | Words break into particles pulled into a point | `lines`, `target`, `size` |
| `ParticleStage.tsx` | three.js stage + fast particle cloud | `camZ`, `count`, `update(i, p)` |
| `Smoke.tsx` | Soft drifting texture over flat backdrops | `strength` |
| `Grain.tsx` | Film grain, last layer | |
| `math.ts` | `ramp`, `springAt`, `hit`, `hits`, seeded `rnd` | |

## blender/ (4.2, EEVEE Next)

| File | What it gives you | Main parameters |
|---|---|---|
| `core.py` | `Stage`: lights, camera, glow, bloom, dust; `Particles`; materials | `Stage(bg, env, env_power, grain)` |
| `flight.py` | `Flight`: one unbroken camera move through several sets, filaments, on-screen positions exported for overlays | `stops`, `sets`, `hop`, `events` |
| `critters.py` | `Bat`, `Moth` (flapping), `Waves` (expanding wavefronts) | `update(f, rate, amp, glow)`, `pose(loc, rot, scale)` |
| `kit.py` | Product-style builds: softbox lighting, depth-of-field camera, gears, plates, turned and lofted shapes, metal/enamel materials (EEVEE or Cycles) | `setup(engine, samples, look, exposure, transparent)`, `animate(update, total)`; env `PREVIEW=0.5` for quick drafts |

On light backdrops, glow, rings and the hero light wash out to white. Use lit objects and shadow there instead, and raise `env_power` to about 3.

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
