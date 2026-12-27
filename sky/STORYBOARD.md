# Why is the sky blue? (30 s, 1080x1920, 30 fps, Remotion only)

| Frames | Scene | Backdrop and mood | Why |
|---|---|---|---|
| 0-150 | Hook: the question, sun high | Midday sky gradient, deep to pale blue | The subject is the sky itself |
| 150-330 | White beam fans into every colour | Same sky, white and rainbow lines | Shows sunlight is a mix before we split it |
| 330-540 | Red waves pass, blue waves bounce off air molecules | Sky, white molecule dots | Short vs long wavelength reads at a glance |
| 540-720 | Blue arrives at an eye from all over the sky | Sky, dark blue waves | Explains why the whole dome glows |
| 720-900 | Sunset: long path, blue gone, reds left | Sky turns navy to orange, dark ground | The payoff colour change is the explanation |

Render: `node sky/scripts/sound.mjs && npx remotion render sky/src/index.ts SkyBlue out/sky-blue.mp4 --public-dir=sky/public`
