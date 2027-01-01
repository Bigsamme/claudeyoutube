# [NICHE_5] The Cable Snapped. You're Still Fine

841 frames (28.0 s) at 30 fps. Voice: ElevenLabs "Todd". Times come from `src/timing.json`. Made from `beats.txt` by `night1/pipeline/voice.py`.

## Looks

| Scene | Starts | Backdrop and light | Why |
|---|---|---|---|
| `shaft` | 0.0 s | a see-through elevator shaft at night, deep blue glass, amber for the parts that save you, red for what breaks | X-ray needs a dark ground so the glass edges and the glowing parts read at once |

## Beats

| Time (frames) / Beat | Spoken voice line | On-screen visual action | Tool | Camera | From > to | Enters by | Text layer |
|---|---|---|---|---|---|---|---|
| 0:00.0 (0-81) `shaft` 1 | The cable just snapped. You're still fine. | the bundle of ropes above a glass car whips apart in red sparks, a person stands inside | Blender | zoom_in | car_roof > car_roof | opening | CABLE SNAPPED |
| 0:02.7 (81-200) `shaft` 2 | This elevator hangs from several steel ropes, and a single one could hold it. | time rolls back, the ropes are whole again and one of them lights up amber | Blender | zoom_in | car_roof > rope_bundle | camera | 1 ROPE HOLDS IT |
| 0:06.7 (200-280) `shaft` 3 | But say they all break. You drop. | all of them tear, the car starts to fall and the floors race upwards | Blender | zoom_out | rope_bundle > falling_car | camera | captions |
| 0:09.3 (280-351) `shaft` 4 | High above, a small wheel spins with you, | up the shaft to the governor: a toothed amber wheel spinning faster and faster | Blender | zoom_in | falling_car > governor_wheel | camera | captions |
| 0:11.7 (351-398) `shaft` 5 | and it feels the speed. | two weights inside the wheel swing outwards, the faster the wider | Blender | zoom_in | governor_wheel > governor_wheel | camera | captions |
| 0:13.3 (398-481) `shaft` 6 | Just a quarter too fast, and it bites its own rope. | jaws snap shut on the thin rope that runs over the wheel | Blender | zoom_in | governor_wheel > governor_wheel | camera | 25% TOO FAST |
| 0:16.0 (481-534) `shaft` 7 | That yanks a lever, and steel wedges | down along the taut rope to the lever at the car, which flips up | Blender | zoom_in | governor_wheel > wedge_brake | camera | captions |
| 0:17.8 (534-575) `shaft` 8 | slam into the rails. | both wedges hit the rail, sparks shoot up | Blender | zoom_in | wedge_brake > wedge_brake | camera | captions |
| 0:19.2 (575-672) `shaft` 9 | The harder you fall, the tighter they grip. | wedges climb their taper and press on the rail from both sides, sparks fly | Blender | zoom_in | wedge_brake > wedge_brake | camera | captions |
| 0:22.4 (672-788) `shaft` 10 | You stop. Shaken, stuck between floors, alive. | back out: the car hangs still between two floors, both brakes glow, the person straightens up | Blender | zoom_out | wedge_brake > falling_car | camera | captions |
| 0:26.3 (788-841) `shaft` 11 | Now watch it again. | in again to the roof where the ropes are whole for one last moment | Blender | zoom_in | falling_car > car_roof | camera | none |
