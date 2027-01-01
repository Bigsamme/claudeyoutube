# The Window Cracked Nine Kilometers Down: rules for all builders

Read in this order: `CLAUDE.md` sections 4, 5, 6 and 8; `night1/BRIEF.md`; `night1/trieste/script_storyboard.md` (your acts: the contract, with times); `templates/remotion/Rig.tsx`, `Scale.tsx`, `Handoff.tsx`; the worked example `night1/example/src/scenes.tsx`; `night1/trieste/src/Ship.tsx` (the ship, already drawn from the Navy's photo: always use it, with SHIP for its measurements).

- 1920x1080, 30 fps. Sea water is at y >= 950 behind the captions too: the picture always fills the frame.
- Every act is ONE component with ONE `Rig` whose `world` has exactly the anchor names of its beats. World units: metres where possible, y down (depth = +y). The camera is driven by the storyboard alone. Export from your file: `scenes = {act: Component}` and `spots = rigSpots(board, {act: WORLD, ...})`.
- The storyboard's label (Text column) is drawn by you as `Label` (or a `Panel`) IN the scene, near its thing, and it replaces the captions in that beat. In beats with captions: no other text (`data-qa="art"` only for lettering that belongs to an object, like the ship's name). `A / B` = two short labels or two lines. Label at least 44 px on screen, headline numbers 90 px or more.
- Many acts are deep: pictures may be dark, but the subject must read clearly on a phone: rim light, lamp glow, a lighter water gradient behind it. Never a plain black frame. Bigger is better: the subject fills at least a third of the frame unless tininess is the point (then a halo, ring or lamp marks it).
- The look: rich, painted flat design: gradients, light shafts, particles with parallax (marine snow, bubbles), soft shadows, 3-4 depth layers. People: small, well-proportioned figures (use or adapt `Person.tsx`): the two men are Walsh (navy khaki, dark hair) and Piccard (tall, lean, dark sweater), same look in every act.
- Facts are fixed. Do not add numbers or claims.
- Work with your own entry: `night1/trieste/src/index_<PART>.ts` (composition `Trieste`, public dir `night1/trieste/public`), frames in the numbering of the whole film. Never edit `Ship.tsx`, `film.tsx`, `scenes.tsx`, `beats.txt`, `templates/`, or another part's file. Put shared bits of your part in your own file(s) `<PART>*.tsx`.
- No own grain, vignette or caption; `Film` does those. No feTurbulence, no blur filters over large areas, under 1,500 nodes a frame.
- One heavy command at a time, always through `bash night1/pipeline/one.sh`; it may wait while another job runs. Every command starts with `cd` to the project folder. Run no subagents of your own.
- Never touch AfterHoursLore, `out/test_channel_*`, `secrets/`, `.env`, `scripts/upload_youtube.py`, `out/upload_log.jsonl`. No commit, push or upload.
- Look at mid-move frames as well as settled ones: at each beat check start, middle and end. Handoffs: the anchor must really be at the place `spots` says.
