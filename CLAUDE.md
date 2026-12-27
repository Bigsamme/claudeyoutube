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
