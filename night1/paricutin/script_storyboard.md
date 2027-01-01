# This Cornfield Became a Volcano Overnight

2326 frames (77.5 s) at 30 fps. Voice: ElevenLabs "Todd". Times come from `src/timing.json`. Made from `beats.txt` by `night1/pipeline/voice.py`.

## Looks

| Scene | Starts | Backdrop and light | Why |
|---|---|---|---|
| `hook` | 0.0 s | a dry golden cornfield (it was February) in low warm sun, blue hills, a black cone with a glowing mouth and a grey plume | an ordinary field is the strangest place for a volcano, so both stand in one picture |
| `photo` | 28.0 s | the real colour photograph in its slate frame | right after the claim the proof |
| `inside` | 30.3 s | the ground cut open, dark slate rock with amber magma, evening sky | the answer lies under the field, so the ground opens |
| `lava` | 42.7 s | dusk over a valley with a small town and a church, the volcano behind it, red light from the lava | the slow danger and the fast one belong in one place |
| `tower` | 59.1 s | the real photograph in its slate frame | the drawn church turns out to be real |
| `payoff` | 62.5 s | clear morning over a green plain full of old cones, soft haze | the danger is asleep and everywhere at once, so the light is friendly |

## Beats

| Time (frames) / Beat | Spoken voice line | On-screen visual action | Tool | Camera | From > to | Enters by | Text layer |
|---|---|---|---|---|---|---|---|
| 0:00.0 (0-89) `hook` 1 | This volcano was a cornfield yesterday. | a steaming black cone stands in the middle of a golden cornfield, a farmer in a straw hat looks up at it, glowing rocks fly | Blender | zoom_in | young_cone > young_cone | opening | 1 DAY OLD |
| 0:03.0 (89-229) `hook` 2 | One day earlier, a farmer named Dionisio Pulido was burning brush right here. | time runs back: the cone sinks into the ground, dry corn stands again, the camera comes down to the farmer | Blender | zoom_in | young_cone > farmer | camera | captions |
| 0:07.6 (229-390) `hook` 3 | Then his field cracked open. The ground swelled up until it was taller than he was. | a glowing crack runs through the rows, the ground beside the farmer swells up over his head, he steps back | Blender | zoom_in | farmer > crack | camera | captions |
| 0:13.0 (390-518) `hook` 4 | It hissed. It stank of rotten eggs. So he got out of there. | smoke and glowing bits burst out of the crack, he turns and leaves | Blender | zoom_out | crack > smoking_field | camera | captions |
| 0:17.3 (518-663) `hook` 5 | By the next day, his field was under a hill as tall as a fifteen-story building. | the cone bursts up out of the crack and buries the field, the camera flies back | Blender | zoom_out | smoking_field > young_cone | camera | 50 m IN ONE DAY |
| 0:22.1 (663-851) `hook` 6 | But it kept growing. Within a week, it had doubled. Within a year, it was as tall as the Eiffel Tower. | the cone doubles, then grows until the ghost of the Eiffel Tower beside it is no taller | Blender | zoom_out | young_cone > grown_cone | camera | 1 WEEK: 100+ m / 1 YEAR: 336 m |
| 0:28.4 (851-920) `photo` 1 | And yes, this is a real photo. | the real 1943 photograph: a person in a shawl looks at the smoking cone | Real picture | match_cut | grown_cone > real_cone | anchor lock | captions |
| 0:30.7 (920-981) `inside` 1 | So where did all that rock come from? | down through the layers under the cone to the magma | Remotion rig | tilt_down | real_cone > magma | pan | captions |
| 0:32.7 (981-1103) `inside` 2 | Magma had found a brand new way up, straight through solid ground. | a glowing finger of magma pushes up through the layers and breaks the surface | Remotion rig | tilt_up | magma > vent | camera | captions |
| 0:36.8 (1103-1218) `inside` 3 | Gas blew it to pieces in the air, so it rained back down around the hole. | glowing pieces fly out, cool black and rain down on both sides, a pile grows round the hole | Remotion rig | zoom_in | vent > pile | camera | captions |
| 0:40.6 (1218-1290) `inside` 4 | The whole mountain is just the pile. | back: arrows of falling pieces, layer on layer, the pile is the mountain | Remotion rig | zoom_out | pile > whole_mountain | camera | captions |
| 0:43.0 (1290-1412) `lava` 1 | Then came the lava. But it crawled, so people had time to leave. | a wall of black and red lava creeps in from the volcano, people walk away from it | Remotion rig | pan_right | whole_mountain > lava_front | scale through | captions |
| 0:47.1 (1412-1519) `lava` 2 | It swallowed two entire towns, and it killed nobody. | the lava pushes over the houses and round the church | Remotion rig | pan_right | lava_front > church | camera | captions |
| 0:50.6 (1519-1659) `lava` 3 | The ash cloud was worse. It made its own lightning. Three people died. | up to the ash cloud: lightning jumps through it | Remotion rig | tilt_up | church > ash_cloud | camera | captions |
| 0:55.3 (1659-1775) `lava` 4 | Then, nine years after that first crack, it just stopped. | the glow and the cloud die, only stars and a cold black mountain are left; the camera comes down to the tower | Remotion rig | tilt_down | ash_cloud > church | camera | 9 YEARS LATER |
| 0:59.2 (1775-1888) `tower` 1 | Today, one church tower still sticks out of the lava. | the real photo of 2026: the church tower stands in the lava, the volcano behind it | Real picture | match_cut | church > old_volcano | anchor lock | captions |
| 1:02.9 (1888-1932) `payoff` 1 | And here's the strange part. | the dead grey volcano from the air, no smoke | Blender | zoom_in | old_volcano > old_volcano | scale through | captions |
| 1:04.4 (1932-2147) `payoff` 2 | It will never erupt again. Volcanoes of this kind only get one shot. So the next eruption here has to open somewhere new. | the camera rises: behind it stands one old cone after another, up to the horizon | Blender | zoom_out | old_volcano > cone_field | camera | ONE SHOT ONLY |
| 1:11.6 (2147-2243) `payoff` 3 | There are already about fourteen hundred vents around it. | farther up: hundreds of cones light up in amber | Blender | zoom_out | cone_field > all_cones | camera | ABOUT 1,400 VENTS |
| 1:14.8 (2243-2326) `payoff` 4 | Maybe the next one is under somebody's corn. | down to a cornfield between them, a farmer at work, a thin crack begins to smoke behind them | Blender | zoom_in | all_cones > next_field | camera | captions |
