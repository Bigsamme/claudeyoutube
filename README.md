# Video projects

Remotion + Blender videos. House rules are in `CLAUDE.md`, reusable pieces in `templates/` (start with `templates/README.md`).

| Folder | Video |
|---|---|
| `src/` | The Borrowed Key (Remotion only) |
| `version-blender-only/`, `version-hybrid-continuous/`, `version-hybrid-smart/` | The same film rebuilt three ways |
| `echolocation/` | 38 s narrated explainer |
| `showcase/` | Five stills and five 20 s films |
| `sky/` | 30 s "Why is the sky blue?" (Remotion only) |
| `kola/` | 2:44 narrated Short on the Kola Superdeep Borehole (Blender + Remotion) |
| `mponeng/` | 2:00 narrated Short on the Mponeng gold mine and the microbe that lives on radiation (Blender + Remotion). `mponeng/render-plates.sh`, then `mponeng/render-final.sh` |
| `gps/` | 10-minute GPS explainer (in progress) |

## Set up on a Windows PC

1. Install [Git](https://git-scm.com), [Node.js 24 LTS](https://nodejs.org), [Python 3](https://www.python.org), [FFmpeg](https://ffmpeg.org) (on your PATH) and [Blender 4.2 LTS](https://www.blender.org/download/lts/4-2/).
2. `git clone https://github.com/Bigsamme/claudeyoutube.git`
3. `cd claudeyoutube`
4. `npm install`
5. `npm run dev` opens the preview.

The Blender kit picks an NVIDIA card (OptiX) by itself for Cycles. One Blender film on Windows PowerShell, from the project root:

    $env:OUT="showcase/frames/05"; $env:SPP="32"
    & "C:\Program Files\Blender Foundation\Blender 4.2\blender.exe" -b --factory-startup -P showcase/film/05_volcano.py

`render-queue.sh`, `showcase/films.sh` and the `render.sh` files are Mac scripts (zsh, `lockf`, `caffeinate`). On Windows run the commands inside them one at a time.

Not in the repo: finished videos (`out/`), Blender frames, and video backdrops. Rebuild a backdrop with that folder's `render.sh`, and the showcase soundtracks with `node showcase/sound.mjs`.

## The Borrowed Key

30-second vertical video (1080x1920, 30fps, 900 frames) on what THC does to the mind and body.

- Preview: `npm run dev`
- Render: `npx remotion render BorrowedKey out/borrowed-key.mp4`
- Rebuild the soundtrack: `node scripts/make-track.mjs` (writes `public/track.wav`)

Scene timings live in `src/BorrowedKey.tsx`. At 120 BPM a beat is 15 frames and a bar is 60; keep cuts on multiples of 60.
If you move a scene or a beat hit, update the matching frame numbers in `scripts/make-track.mjs`.
