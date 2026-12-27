# Video production rules

Apply these automatically to every video built in this project. `/templates/` means the `templates/` folder at the project root.

## 1. Decide whether to parallelize, based on length and complexity

- **Do NOT force parallel subagents on short/simple videos** (about 1 minute or fewer, or only a handful of simple scenes). Build straight through in one clean pass; splitting adds overhead without saving meaningful time.
- **DO use parallel subagents on longer or multi-scene videos** (1.5-3+ minutes, 10-minute long-form, or any video with heavy Blender + Remotion work):
  1. Lock the script, ElevenLabs voiceover, and exact word/scene timestamps FIRST in the main agent.
  2. Dispatch independent subagents in parallel to build separate scene components (e.g. scenes 1-3, scenes 4-6, and any Blender Python scripts for hero 3D shots).
  3. Keep each video in its own subfolder or git worktree so parallel runs never overwrite each other.

## 2. Queue renders safely (never thrash the GPU/CPU)

- Build code in parallel, but run **renders sequentially**: one heavy Blender or Remotion render job at a time per machine, via a queue script (`.sh` or `.bat`) that logs errors to a file the user can check from their phone. On the Mac that is `./render-queue.sh` (`add NAME -- COMMAND`, `start`, `status`, `retry`); its status file is iCloud Drive > Render Queue > `status.txt`.
- Before any long/unattended render, render **3-5 fast test frames** first and verify there is no clipping, black screen, or unreadable/low-contrast text. Use `./render-queue.sh test ENTRY COMP PUBLIC_DIR F1 F2 F3` for Remotion, or `check IMAGE...` for Blender frames, then look at the contact sheet it writes.
- Respect machine strengths when splitting work:
  - **Mac (M1 Max):** Remotion builds/renders and short/light Blender scenes.
  - **PC (7500X3D + RTX 5070):** heavy Blender EEVEE or hero Cycles renders.

## 3. Curate the shared `/templates/` library automatically

- **Before building new scenes, always check `/templates/` first** (index: `templates/README.md`) and reuse existing assets when they fit.
- Whenever a video is finished (short or long), save reusable assets into `/templates/`, each with a brief 1-2 line README note or comment explaining what it does and its parameters, if **either** is true:
  - It took a long time or complex iteration to get right and is likely to be used again (e.g. Blender lighting/camera rigs, particle systems, complex shaders, custom chart layouts).
  - It turned out **really good** visually, even if it was quick to build (e.g. clean HUD overlays, reticle brackets, timeline rulers, transitions, typography presets).

## 4. Visual style

- **Match the environment to the subject.** Never force a dark charcoal or obsidian background by default. Choose background color, lighting, material finish, and accent colors based on what each scene depicts (e.g. sunlit sky/ocean for marine life, warm studio tones for everyday objects, crisp light or dark contrast depending on readability and mood).
- **Keep HUD/overlays adaptable.** Have Remotion adapt text color, border contrast, and chart/axis styling to the scene's background so callouts stay sharp on both light and dark shots. Only use HUD/reticle/chart elements when they support the visual, not to clutter every frame.
- **Explain the visual choice in the storyboard.** Before coding or rendering, list each scene's chosen backdrop, lighting mood, and why it fits that moment.

## 5. Quality assurance (blocking, every video: Remotion, Blender and hybrid)

1. **Explicit caption and diagram safe zones (zero overlap).**
   - Reserve a dedicated bottom caption safe band (e.g. bottom 12-18% on vertical, 8-12% on horizontal). Keep all diagram labels, axis titles and counters inside the inner content bounds above it. Use `templates/remotion/SafeZone.tsx`.
   - Never let top headers, badges or HUD text touch or sit behind horizon lines, water/mud surfaces, masks or z-index layers unless intentionally masked with a clean reveal.
2. **No placeholder or raw-debug UI.** Every map pin, callout card, badge and overlay must carry real, specific subject context (no bare single letters, generic "GO DOWN" arrows or unstyled boxes).
3. **Audio-locked animation timing.**
   - Count-ups, progress bars, reveals and transitions must finish *on or just before* the spoken number/claim lands, never trail behind the voiceover.
   - Every scene must pass a timestamped contact sheet check (e.g. 1 frame every 5-10 seconds + every major cut/callout) before final encoding.
4. **Automated pre-render QA gate (blocking).**
   - Before outputting a final MP4, run `node templates/qa/qa.mjs <video>/qa.json`. It checks (a) bounding-box/layout collisions and clipped text, (b) contrast/legibility against the scene's actual background, and (c) audio/counter alignment, and writes the timestamped contact sheet. Look at the sheet too: the script cannot see text crossing a drawn horizon line or judge placeholder UI.
   - Fix any flagged frame in code and re-verify before declaring a video done.
5. **Promote fixes into `/templates/`.** Whenever a layout, caption-safe wrapper, chart or callout pattern is fixed so it survives QA cleanly, update or add the hardened version in `/templates/` so future videos inherit the fix automatically.

## 6. Pacing and storytelling (every video)

1. **Require a two-column A/V script (voice + visual storyboard) BEFORE building any scene.**
   - Save it to `script_storyboard.md` in each video's project folder.
   - Break the narration into short beats (roughly every **2-4 seconds** or one distinct idea per row).
   - Every row must specify: **Timestamp / Beat ID**; **Spoken Voice Line** (exact narration); **On-Screen Visual Action** (what *actually* appears, moves, morphs or compares, never just "slow zoom on background"); **Tool** (Remotion, Blender or Hybrid).
2. **"Show every interesting claim" rule (anti-slow-movement).**
   - No static or slow-drift visual may sit on screen for more than **~3-5 seconds** without a meaningful visual change, reveal, callout, cutaway, comparison or camera beat that directly illustrates what is being said.
   - Whenever the voiceover mentions a **specific number, scale comparison, physical mechanism, surprising fact or cause-and-effect**, build a dedicated visual for it (e.g. side-by-side scale silhouette, cross-section, animated diagram, particle demo or pop-in callout card). Don't just put captions over a slow pan.
   - If a beat only has captions and ambient motion, flag it as weak during storyboard review and replace it with a concrete visual idea before writing code.
3. **Keep the storyboard and render aligned.** Check the final timestamped contact sheet against `script_storyboard.md` to confirm every planned visual actually rendered and lands on the right spoken word.

## 7. Uploading to YouTube (StrataCurious)

- **Tool:** `scripts/upload_youtube.py` (`--help` lists every option). Install once per machine: `python -m pip install --user -r scripts/requirements-youtube.txt`.
- **Sign in once per machine** (opens a browser; pick the **StrataCurious** channel, not the personal profile): `python scripts/upload_youtube.py --auth`. It saves `secrets/token.json`, and only if the channel really is StrataCurious. No other command opens a browser.
- **Upload:** `python scripts/upload_youtube.py --file out/film.mp4 --qa film/qa.json --title "..." --description "..." --tags "a,b"`. Defaults: private, category 28. Add `--publish-at 2027-01-05T14:00:00Z` to schedule, or `--morning-drop` for the next free 09:00 local time (one drop a day). Try `--dry-run` first: it runs every guard and uploads nothing.
- **Overnight, Mac:** `./render-queue.sh add NAME --upload film/qa.json out/film.mp4 --title "..." [options] -- RENDER COMMAND` runs the QA gate, the render, then a private morning-drop upload. `--privacy` or `--publish-at` overrides the schedule.
- **Overnight, PC:** `bash film/render-final.sh && python scripts/upload_youtube.py --morning-drop --file out/film.mp4 --qa film/qa.json --title "..."`.
- **Guards (never work around them):** the file must be a non-empty `out/*.mp4` that matches a film the QA gate passed, with nothing it is built from changed between the gate and the render, and not already in the log. **The script cannot tell whether anyone looked at the contact sheet: look at it before queueing an upload.** A scheduled film goes public on its own.
- **Ask the user before using `--privacy public` or `unlisted`,** `--again`, or a different `--channel`, unless they asked for it.
- **Results** go to `out/upload_log.jsonl`. **Never** print, commit or hardcode anything from `secrets/`.
- **If the sign-in expires every 7 days,** the Google Cloud app is still in "Testing": publish it to "In production", then run `--auth` again.
