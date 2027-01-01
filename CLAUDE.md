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
4. **Package first.** Before the script, write the idea as a title of about 6 words and picture a thumbnail with one clear subject. If either is weak, change the angle before spending any render time.
5. **Stakes, not a list of facts.** Open on the climax or the strangest picture, with no welcome, and no background. Name the subject within 3 seconds. A date may come first only if it drops the viewer into a scene. Plant a question and hold back its answer. Open a small new question before closing the last one: every 15-20 s in a Short, every 60-90 s in long-form. True facts only: tension comes from the order, never from exaggeration.
6. **One dominant emotion per video:** awe and scale for StrataCurious, quiet dread and mystery for AfterHoursLore. Cut any line that does not feed it.
7. **Human scale.** Next to every big size or distance, show something people know (a person, a skyscraper, an airplane) at true scale.
8. **Recognisable colour.** Underground science: cold slate with amber accents. Late-night horror: desaturated charcoal with warm flashlight tones. Section 4 still decides the backdrop of any scene set elsewhere, such as sky, sea or desert; keep the accent colour there.
9. **Voice rhythm.** Mix short 3-4 word punches with one longer setup sentence. Never several sentences of the same length in a row. Shorts: 60-90 s at about 185 script words a minute (165 as YouTube captions count them), the median of 20 outlier Shorts on the reference channels, scanned 27 December 2026.
10. **Layered sound, every video.** A low riser before a reveal, a soft whoosh when an overlay slides in, a quiet sub-bass thump on key numbers, and one 0.8 s of total silence right before the twist (`night1/pipeline/sound.mjs`: `rise`, `whoosh`, automatic thumps, `hush`).
11. **Boredom test.** Look for the dullest stretch of the finished film (a person: play it at 1.5x speed and note where the eyes drift; Claude: compare neighbouring contact-sheet frames and reread the script aloud in time). Cut or rebuild it.
12. **Learn from retention after 48 hours.** A cliff at 0:03 means the opening picture did not match the title; a flat middle means the script works; a bump means people rewatched. Write the lesson into the next script. `scripts/competitor_intel.py` shows how outlier videos on other channels open and pace themselves: study the structure, never copy a script. fern and Visual Venture are on the list for how they use real pictures and voices: learn the method, never imitate their look.
13. **Real pictures as proof.** When a true, clear, free photo or short clip of the thing exists, show it for 1.5-4 s, best right after the reconstruction. `python scripts/fetch_archival_media.py "words" --slug SLUG` finds and fetches it (Wikimedia Commons, NASA, USGS, NOAA; public domain, CC0, CC BY only) and logs every file in `out/assets/archival/SLUG/credits.json`; `--use N --as NAME` puts it into the film. Show it only in `templates/remotion/Evidence.tsx`: dark-slate frame (`#181B22`), light grain and vignette, slow zoom, source badge ("REAL PHOTO, 1929"). The label says what it really shows, nothing is altered beyond crop, zoom and pan, and `auto.py` and `batch.py` add the credit to the description by themselves (any other upload: `--slug SLUG --credits`). No fitting picture: none.
14. **Other voices only for real quotes or a real change of perspective.** One narrator leads. In `script.txt` a paragraph may start with `[voice_role: quote NAME]` (verbatim words of a witness, a scientist or a mission log) or `[voice_role: secondary NAME]` (a distinct other point of view); without a tag it is the narrator's. **16:9 long-form:** short turns, far apart, never co-host banter. **9:16 Shorts:** one voice, unless a quote is the opening hook. Name on screen (`QuoteTag`), source linked, never a living person, an imitation or an invented quote. `night1/pipeline/roles.py` holds the format and enforces the limits. Every voice clip is brought to -14.0 LUFS (±0.5) and at most -1.0 dBTP before clips are joined (`night1/pipeline/loudness.py`).

## 7. Uploading to YouTube (StrataCurious)

- **Tool:** `scripts/upload_youtube.py` (`--help` lists every option). Install once per machine: `python -m pip install --user -r scripts/requirements-youtube.txt`.
- **Sign in once per machine** (opens a browser; pick the **StrataCurious** channel, not the personal profile): `python scripts/upload_youtube.py --auth`. It saves `secrets/token.json`, and only if the channel really is StrataCurious. No other command opens a browser.
- **Upload:** `python scripts/upload_youtube.py --file out/film.mp4 --qa film/qa.json --title "..." --description "..." --tags "a,b"`. Defaults: private, category 28. Add `--publish-at 2027-01-05T14:00:00Z` to schedule, or `--morning-drop` for the next free 09:00 local time (one drop a day). Try `--dry-run` first: it runs every guard and uploads nothing.
- **Overnight, Mac:** `./render-queue.sh add NAME --upload film/qa.json out/film.mp4 --title "..." [options] -- RENDER COMMAND` runs the QA gate, the render, then a private morning-drop upload. `--privacy` or `--publish-at` overrides the schedule.
- **Overnight, PC:** `bash film/render-final.sh && python scripts/upload_youtube.py --morning-drop --file out/film.mp4 --qa film/qa.json --title "..."`.
- **Automatic Shorts:** a scheduled task makes one Short per run and schedules it for the next free 12:00 or 00:00 local time, following `night1/AUTO.md` (topics: `night1/TOPICS.md`, tool: `python night1/pipeline/auto.py status`). Each run opens with the Hook Lab's pick and is audited before the upload; both can stop it, and so can a real picture or quote without its credit. Pause: create `out/night1/PAUSE`. `--noon-midnight` is the uploader option behind it.
- **Thumbnails:** after every render run `python scripts/thumbnail.py out/film.mp4 --qa film/qa.json` (`batch.py`, `render-queue.sh add --upload` and `mponeng/render-final.sh` already do; add it to any new render script). It writes `out/film.thumb.jpg` (1080x1920 or 1920x1080, under 2,000,000 bytes) without captions, and the uploader sets it right after the upload. Films share `out/`, so never use a bare `out/thumb.jpg`. Every new film gets a designed thumbnail (section 9): `"thumb": "film/thumb.json"` in `qa.json`. A bare moment (`26.5`) or a picture (`"film/art.png"`) still works for old films only. **Look at the thumbnail before queueing an upload.** A thumbnail error is only a warning, in the console and the upload log.
- **First 0.15 s of every Short:** a strong, finished picture (no black, blank or fade-in), because YouTube may show it as the cover. The QA gate blocks a blank one.
- **Never handle AfterHoursLore or `out/test_channel_*` here:** the uploader and the thumbnail script refuse them.
- **Guards (never work around them):** the file must be a non-empty `out/*.mp4` that matches a film the QA gate passed, with nothing it is built from changed between the gate and the render, and not already in the log. **The script cannot tell whether anyone looked at the contact sheet: look at it before queueing an upload.** A scheduled film goes public on its own.
- **Ask the user before using `--privacy public` or `unlisted`,** `--again`, or a different `--channel`, unless they asked for it.
- **Results** go to `out/upload_log.jsonl`. **Never** print, commit or hardcode anything from `secrets/`.
- **If the sign-in expires every 7 days,** the Google Cloud app is still in "Testing": publish it to "In production", then run `--auth` again.

## 8. StrataCurious format rules (every Short and long-form, on top of sections 1-7)

- **No dead air at 0.00 s.** Trim all silence before the first spoken word. The first picture is the sharpest anomaly, scale contrast or contradiction, and it must work on mute.
- **Hook** (videos of the Blast-style test: section 10 instead)**:** before the voice is recorded, `python scripts/hook_lab.py SLUG` picks the opening line and its 2-4 words for the first picture. That text stands in the upper safe zone from frame 0, clear of the Shorts buttons and the subtitles, so the premise reads on mute.
- **Repeat what wins.** Keep a consistent series recipe (depth cutaways, "what's actually underneath X", scale stacks) and vary the winning formats instead of inventing a new look for every upload.
- **Never pad.** Cut to the shortest runtime the story earns; do not stretch a 45-60 s idea to 2-3 minutes.
- **Loop the ending.** Where it feels natural, a Short cuts or leads back into its opening beat instead of a generic outro.
- **After every render:** `python scripts/pacing_audit.py out/film.mp4` (stagnation, medium resets, silence, loudness, voice rhythm). Fix every FAIL before an upload and look at every WARN.
- **Before any upload, also check:** no duplicated words or stray voice artifacts, and clean wipes (no half-reveals left on screen, no clipped headers).
- **Shorts are 1080x1920, long-form is 16:9.** The batch log marks each film's `format_cohort` (`short_under_60s`, `short_1_to_3m`, `longform_10m`) for comparisons.
- **Lead to the long film.** When a long film on the same topic exists, link it in the Short's description without spoiling the Short's payoff.

### Continuity: one thought per beat, one camera per act

For StrataCurious this replaces the 2-4 second rows of 6.1 and the 3-5 second limit of 6.2: a shot may run as long as its thought, provided something carries it.

1. **Beats, not clips.** A beat is one thought carried by one camera movement: a 1.5 s punch or a 7-9 s push. Never type in a length: `duration_s` comes from the voice's own word times. The plan is `night1/SLUG/beats.txt`:

   ```
   ## scene | mood | - | backdrop and light | why | act
   first words | what is on screen | media_mode | camera_axis | entry_anchor > exit_anchor | text
   ```

   | Field | Values |
   |---|---|
   | `act` | `hook`, `scale`, `mechanism`, `evidence`, `payoff`, or another short name |
   | `media_mode` | `blender_3d`, `continuous_camera_rig` (drawn 2.5D world), `archival_plate` (real picture), `remotion_overlay` (drawn onto the shot that is running) |
   | `camera_axis` | `zoom_out`, `zoom_in`, `pan_left`, `pan_right`, `tilt_up`, `tilt_down`, `orbit`, `match_cut` |
   | `entry_anchor > exit_anchor` | the thing the beat starts on and the thing it ends on, e.g. `blast_ring_center > tree_line_horizon`. One name: it stays there |
   | `method` (seventh field of the `##` line, optional) | how the act is made: section 11 |
   | `text` | nothing: the captions. Words: that label instead of the captions (`A / B`). `-`: no text |

   `voice.py` turns it into `src/storyboard.json` (a `continuity` block and real times for every beat), which the renderers, the QA gate and the audit read. Dry run: `python night1/pipeline/continuity.py SLUG`.
2. **One act, one camera, one world, one light.** All beats of an act are one unbroken shot: `Rig` (`templates/remotion/Rig.tsx`) for a drawn world, `Act` (`templates/blender/rig.py`) for one Blender plate per act. Never reset light or place in the middle of a thought.
3. **Anchors hand over.** A beat that starts on the thing the last one ended on is handed over (scale-through, whip pan or anchor lock, `Handoff.tsx`; other looks with `turns`, `Transitions.tsx`). Without a common anchor it is a hard cut: keep those for a real break, never two in a row.
4. **Comparisons stand in the scene.** Ghosted silhouettes, rulers, outlines and depth lines at true size on the scene's own ground (`Ghost`, `Ruler`, `Footprint`, `Level` in `templates/remotion/Scale.tsx`; `Projection` and the depth gauge `DepthAxis` in `Gauge.tsx`; `ruler` and `ghost` of `templates/blender/lookdev.py`). A full-screen comparison card only when there is no ground to stand on; the dry run warns about it.
5. **One lens.** `Film` with `board` puts the same grade over Blender, drawings and real photos (`Lens.tsx`): locked colour temperature, soft highlights, slate shadows and amber lights, light vignette, fine grain (`templates/grade.json`; `templates/grade.py` for a clip that never goes through Remotion). Add no grain or vignette of your own.
6. **One text layer per beat:** the captions or one label, never both. The QA gate blocks a second one. Source badges and name plates do not count.
7. **The audit asks what carries the picture, not how often it cuts.** More than 4 s (long films: 7 s) without a cut, a change, a moving camera or a growing callout is a WARN, more than 6 s (10.5 s) a FAIL. Three changes of medium within 15 s that no anchor hands over are a WARN.

Worked example: `night1/example/` (never upload it). Storyboards with the old three columns still work, with hard cuts and captions all the time.

**No raw plastic in Blender.** New rock, ground and metal start from `templates/blender/lookdev.py` (`use()`, then `terrain`, `scatter`, `edges` and the `SC_` materials), not from a plain `pbr` colour. After a Blender update run its `-- check` first. No add-ons, and no code or node groups copied from GPL projects (`out/staging/blender_upgrade/vendor_manifest.md`).

**Imported 3D assets over hand-coded primitives (from 1 January 2027).**
- **Never build close-up procedural 3D humans or hands from primitives in Python.** Primitive capsule people suppress likes and shares even when retention is high. Use a rigged character + Mixamo action from `assets/blender/characters/` via `templates/blender/assets.py` (medium/wide framing with clean stylized shading), a tiny distant scale silhouette (`style="silhouette"`), stylized 2D Remotion figures, or real archival photos (`Evidence`).
- **Check the 3D library before writing custom `*lib.py` geometry:** inspect `assets/blender/manifest.json` (`python scripts/fetch_3d_asset.py list`) or fetch verified CC0 / Public Domain / CC-BY models and Poly Haven HDRIs via `scripts/fetch_3d_asset.py`. Only hand-code terrain cutaways, scale diagrams, or mechanical cross-sections that cannot be imported.
- Load models with `templates/blender/assets.py` (`load`, `play`, `hdri`, `write_credits`) so metric scale, grounding (`z=0`), NLA animation timing, and CC-BY attribution (`assets_3d.json`) are automatic. Never import NC, ND, SA, editorial, or unverified-licence models.

## 9. Thumbnails: made to be clicked (every StrataCurious video)

The user's rule since 29 December 2026, after a dark film frame that only repeated the title: a thumbnail is a visual promise plus a question left open. It must say **one clear idea in under a second at phone size**, and it works **with** the title, never as a copy of it.

1. **One focal point.** One dominant subject, or a clear human or scale silhouette. No crowded scenes, no groups, no geology labels. Two pictures side by side at most, and only when the contrast between them is the idea.
2. **Hard contrast.** A bright, lit subject on a dark ground with amber, yellow or white accents, or the reverse. A murky film frame is not a thumbnail: render or light the subject again for it.
3. **1 to 5 bold words** in a heavy sans-serif with an outline and shadow. They add what the title does not say.
4. **An open loop.** Before and after, a depth or size comparison, an unresolved anomaly, or the question the people in the story faced. Leave the answer to the film.
5. **People beat machinery.** Look first for a real face or person (a free archive photo, cropped but otherwise unaltered), then for a human-scale cue, then for the object alone.
6. **True, and paid off in the film.** Clicks followed by people leaving hurt the video. Never exaggerate and never show what the film does not contain.
7. **Recognisable.** Dark slate and amber `#FFC21A`, Arial Black, the same few layouts.

How: write `film/thumb.json` (fields: `python scripts/thumbnail_art.py --help`; example `night1/trieste/thumb.json`) and run `python scripts/thumbnail_art.py film/thumb.json`. It draws the picture and blocks more than 5 words, words from the title, small letters, text over the subject or under YouTube's own overlays, and flat or dark pictures. It cannot tell whether anyone would click. So for every film:

- Sketch **at least two different ideas** and compare them. Keep the one that makes a stranger ask a question.
- **Look at `out/staging/thumb_NAME.jpg`**, above all the small one. Not clear in one second? Then change the idea, not the font.
- In long films the user sees the choices before the upload when they are there to ask.

## 10. The Blast-style test: 12 Shorts (from 30 December 2026)

The user's decision of 29 December 2026: first a test of six entertainment niches, then, the same evening, after *The Blast That Left No Crater* had passed 7,500 views in 18 hours, **one direction instead: 12 Shorts in the manner of Blast.** Real, extreme and seemingly impossible events and places, in three close themes of four Shorts each. Afterwards their 48-hour numbers are compared and the user decides what comes next. Until then this section decides **what** the automatic Shorts are about; everything about **how** they are made (sections 1 to 9) stays as it is. No heists, mind tricks, gadgets or medieval curiosities.

**What makes it Blast-style:** one real event or place; a result that contradicts its cause, visible in the first picture; a person at human scale early on; a wrong guess that the evidence breaks; one answer near the end that makes the first picture make sense; if there is one, the real photo as proof.

| Tag | Theme | Angle | Pictures | Emotion |
|---|---|---|---|---|
| `[NICHE_1]` | Impossible scale | Places, forces and what-ifs too big to picture | True-size comparisons in Blender, big camera moves | awe |
| `[NICHE_2]` | Survival against the odds | Real people against the sea, ice, fire or a dead machine | 3D cutaways, paths, rising water or pressure, a countdown | suspense, then relief |
| `[NICHE_3]` | Disasters that make no sense | Real catastrophes whose traces contradict what everyone expects | The scene rebuilt, the wrong guess as a ghost, the mechanism in cross-section | disbelief, then understanding |

1. **Cold-browse hook, no exceptions.** Within the first 1.5 seconds (about five spoken words, and on mute from frame 0) there is a visual contradiction, a shock of scale, a life-or-death stake or a prompt to do something. Never a definition, a date, a place, "Did you know", "Imagine" or any other lecture opening. The story's name and place may follow within the first 5 seconds. The hook is written by hand with `auto.py hook` (the Hook Lab only knows landscapes and disasters).
2. **Tag everything.** `[NICHE_N]` is the first line of `script.txt` (never spoken) and stands in `video.json`, the storyboard's title and the log; the film is called `SLUG_nicheN_short.mp4`. Never put the tag in the public title or description.
3. **Rotate evenly.** The order is 1 2 3, four times, so every theme gets two midnight and two noon slots. `auto.py new` refuses any other theme. A video counts once it is uploaded; a topic that falls through is replaced within the same theme. The plan is in `night1/TOPICS.md`.
4. **One thing changes: the topic.** (Section 11 applies from the third video on to all three themes alike; name this when the numbers are compared. So does the narrator: the user changed it on 30 December 2026, from the fourth video on.) Same voice, length (60 to 90 s, less if the story is told), slots, thumbnail and end for all 12, or the comparison means nothing.
5. **Still true.** Two trustworthy sources for every fact. A what-if shows real measurements and says on screen that it is a simulation. Legends are called legends. Dates, sums and quotes that sources dispute are left out or marked "about".
6. **People.** No living private person by name (say "the ship's cook"), no accusation beyond a conviction, the dead with respect, nothing gory, no picture of a body.
7. **No name-and-size block.** In the first 15 seconds no sentence exists only to give a name, a size, a place or a date. In *This Hole Has Been on Fire* viewers fell from 110% to 86% during exactly such lines. Say the name inside a sentence in which something happens; sizes go on screen.
8. **Judge it soberly.** `python night1/pipeline/niches.py` compares views and likes 48 hours after each video went public; retention comes from `scripts/youtube_analytics.py` two to three days later. Four videos per theme show a direction, not proof: one lucky video can decide it. Name the spread within a theme, compare with *Blast* and the other earlier Shorts too, and never rename or rebrand anything without the user.

After the twelfth video the length test begins by itself (section 12).

## 11. Engagement: the right way to show it, and a Short that holds people (from 30 December 2026)

The user's order: better Shorts, more ways to make them for different situations, continuous and engaging. It applies to every StrataCurious film, on top of sections 5 to 10.

1. **Choose the way by the situation.** `python night1/pipeline/methods.py` lists all eleven with when to take and when not to; `methods.py SLUG` suggests them for a script. One way per act, two to four in a Short.

   | The moment | Way |
   |---|---|
   | The event itself, the hook | `scene_3d` |
   | Where is it, how far, how big an area | `map_dive` (satellite pictures from the globe to the spot) |
   | A canyon, volcano, slide, coast | `real_terrain` (its true relief in Blender) |
   | What is inside or underneath | `cutaway` |
   | Water, lava or sand that moves | `simulation` |
   | Everybody expects A, it was B | `versus` |
   | How tall, how long | `line_up` |
   | It really happened | `real_picture`, several of them `photo_board` |
   | Darkness, narrowness, danger | `first_person` |
   | Nobody could see it | `instrument` |

2. **The first ten seconds decide.** Nearly all viewers who leave do it there. A second picture within 3.6 s, at least three beats in the first 10 s, and no line that only gives a name, a size, a date or a place: such lines stand at the steepest early loss of every film measured so far.
3. **Something turns at least every 12 s:** a new act, a label, a *but*, *so* or question.
4. **Bake one viewer-reaction beat into the script itself (from 1 January 2027).** Studio data showed 78–82% Stayed to Watch and 60–68 s AVD still stalling at 8K–17K when like rates sit at 1.4–2.4% and shares near 0. Include at least one natural **intuition check or visceral choice** inside the spoken script (call out the wrong guess most people make before the real number, or put a 1-second personal gut-check right at the twist—never cheap "like & subscribe" or "comment below" begging).
5. **End on the twist, zero outro cadence, zero trailing silence.** Never close with a tidy museum-plaque summary or trailing fact ("and it's still active"). Deliver the payoff in the final 1.5–2.5 s, trim trailing silence to `<= 0.05 s` when `"loop"` is set (`voice.py`), and let the ending fly straight back into frame 0.
6. **Real archival proof whenever available.** Every one of the channel's top 4 Shorts (`7.8K–17.1K`) included 1–2 real archival photos/clips (`fetch_archival_media.py` → `Evidence`). Strongly prefer 1–2 verified real pictures per Short whenever free archive material exists.
7. **These are hints (WARN), not a machine.** The dry run shows them (`night1/pipeline/engage.py`). They come from few films: never bend a true or clear sentence for them.
8. **Learn from every film — and audit narrator changes.** `python night1/pipeline/retention.py --pull` lays YouTube's audience curve over the words, two to three days after publishing, and `python night1/pipeline/niches.py` compares 48-hour performance by theme, length, **and narrator** (`todd` vs `documentary_dry`). Never permanently lock a voice change without checking its 48-hour views, Stayed to Watch %, and like rate. When the numbers disagree with a rule here, tell the user and change the rule.
9. **Satellite pictures** come only from `scripts/fetch_map.py` (NASA, and Sentinel-2 cloudless 2016 by EOX under CC BY 4.0; its later years forbid commercial use).

Worked example of all the ways: `night1/methods/` (never upload it).

## 12. The length test: 12 Shorts (35–45 s vs 55–68 s, updated 1 January 2027)

The user's decision: test shorter Shorts head-to-head against a tightened usual length. *Sunken Ship* hit 82.3% Stayed to Watch and 1:08 AVD but dropped to 73.3% viewed at 94 s, while *Blast* led at 67 s (89.2% viewed).

1. **Six short (35 to 45 s), six usual (55 to 68 s), mixed.** `niches.py` (`PLAN`) gives every theme each length once at noon and once at midnight. Both lengths run at the same time, because the channel grows: against older videos the newer ones would win by age alone. The length test starts automatically after the 12 Blast-style videos, or **immediately** if `out/night1/LENGTH_TEST` exists or `STRATA_LENGTH_TEST=1` is set. `auto.py start` names theme and length, `auto.py new` writes `"length"` into `video.json`, and `script`, `check` and `release` refuse a film outside its range.
2. **Only the length changes.** Themes, hook, voice, pace, look, thumbnail and ending stay as in sections 8 to 11. Change no other rule while the test runs, and if the user changes one, name it when the numbers are compared.
3. **Short means one idea, not a long film spoken faster.** Hook, the wrong guess or the danger, the evidence, the answer, back to the first picture. About 110 to 135 words (short) or 170 to 210 words (usual), three to five acts. Cut a side fact, never a fact the answer needs, and never a hedge such as "about" or "most likely". Never pad a Short to 80–95 s.
4. **Pick the topic before looking at the length,** in the order of the list (preferring visceral "would someone text this to a friend?" stories over narrow trivia). If a story cannot be told truly in 45 s, take the next line of the same theme and say so in the report.
5. **Judge by views after 48 hours** (`python night1/pipeline/niches.py`), then by engaged views, like rate, shares, and subscribers gained per video. Not by the percentage watched alone: a shorter film always gets a higher one. Six against six shows a direction, not proof: name the spread, and call it open if the two groups overlap widely.

After these 12 the automatic Shorts go back to the older list in `night1/TOPICS.md` until the user decides.
