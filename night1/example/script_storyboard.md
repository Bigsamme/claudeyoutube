# The Blast That Left No Crater

943 frames (31.4 s) at 30 fps. Voice: ElevenLabs "Todd". Times come from `src/timing.json`. Made from `beats.txt` by `night1/pipeline/voice.py`.

## Looks

| Scene | Starts | Backdrop and light | Why |
|---|---|---|---|
| `hook` | 0.0 s | a green summer forest from the air, clear light, amber ring in the middle | the strangest picture first: a star of fallen trees with nothing in its middle |
| `scale` | 2.4 s | the same forest as a drawn map in the greens of summer, white clouds between it and the camera | the size only lands when a city lies on the same ground |
| `evidence` | 7.2 s | the same forest in 1927: silver dead wood, pale sky, patches of snow | cold and still, so the standing trunks come as a surprise |
| `mechanism` | 14.7 s | clear morning sky from the tree line up to eight kilometres, drawn from the side | the answer is a height, so the picture is one tall sky with a ruler |
| `photo` | 26.8 s | the real black and white photograph in its slate frame | right after the reconstruction the real thing |
| `payoff` | 28.6 s | the green forest from the air again, clear light | the question is answered, and the picture leads back into the first frame |

## Beats

| Time (frames) / Beat | Spoken voice line | On-screen visual action | Tool | Camera | From > to | Enters by | Text layer |
|---|---|---|---|---|---|---|---|
| 0:00.0 (0-77) `hook` 1 | This blast left no crater. How? | the star of fallen trees from above; an amber ring closes round the middle that stayed up | Blender | zoom_in | blast_ring_center > blast_ring_center | opening | NO CRATER / ? |
| 0:02.6 (77-134) `scale` 1 | Siberia, nineteen oh eight. | out of the ring: the camera rises through the clouds, the star of fallen trees shrinks in an endless forest | Remotion rig | zoom_out | blast_ring_center > flattened_area | scale through | SIBERIA, 1908 |
| 0:04.5 (134-222) `scale` 2 | One explosion flattens a forest bigger than London. | the front runs outwards and lays the trees down up to the butterfly-shaped edge, then London's outline is drawn on the same ground at the same scale | Remotion rig | zoom_out | flattened_area > flattened_area | camera | 830 SQ MI / LONDON, 607 SQ MI |
| 0:07.4 (222-309) `evidence` 1 | Nineteen years later, scientists finally reach the center, | flight over the dead forest towards the middle, every trunk points away from it | Blender | zoom_in | flattened_area > blast_center | scale through | captions |
| 0:10.3 (309-349) `evidence` 2 | expecting a giant hole. | the crater they hoped for, drawn as a ghost into the real ground of the middle | Blender | zoom_in | blast_center > blast_center | camera | EXPECTED CRATER |
| 0:11.6 (349-453) `evidence` 3 | Instead, they find the trees still standing. | the ghost dissolves, the camera sinks to eye level between bare trunks that stand like poles, two explorers walk in | Blender | tilt_up | blast_center > standing_trunks | camera | captions |
| 0:15.1 (453-499) `mechanism` 1 | It never hit the ground. | the trunks shrink to a tree line, the camera climbs a ruler into the sky, a glowing trail comes in and stops high above the ground | Remotion rig | zoom_out | standing_trunks > burst_point | scale through | captions |
| 0:16.6 (499-580) `mechanism` 2 | Most likely, a space rock the size of an apartment building | into the head of the trail: the rock, and beside it the pale ghost of an apartment building at the same scale | Remotion rig | zoom_in | burst_point > space_rock | camera | captions |
| 0:19.3 (580-634) `mechanism` 3 | burst about five miles up. | it bursts; the camera is thrown back until the ruler shows how high, next to the ghost of Everest | Remotion rig | zoom_out | space_rock > burst_point | camera | 5 MILES UP / EVEREST |
| 0:21.1 (634-659) `mechanism` 4 | Straight below, | down with the wave: it comes straight from above and hits the tree line | Remotion rig | zoom_in | burst_point > stripped_trunks | camera | captions |
| 0:22.0 (659-746) `mechanism` 5 | the blast stripped the branches but left the trunks upright. | the branches fly off every tree, the trunks hold | Remotion rig | zoom_in | stripped_trunks > stripped_trunks | camera | captions |
| 0:24.9 (746-817) `mechanism` 6 | Everywhere else, trees fell outward. | the same camera glides on along the tree line: here the wave comes from the side and the trees topple outwards one after the other | Remotion rig | pan_right | stripped_trunks > fallen_trunks | camera | captions |
| 0:27.2 (817-860) `photo` 1 | The biggest impact in recorded | the real photo of 1929: trunks lying side by side, all in one direction | Real picture | match_cut | fallen_trunks > fallen_trunks | anchor lock | captions |
| 0:28.7 (860-943) `payoff` 1 | history never even landed. | out of the photo into the star from above, time runs back into the first frame of the film | Blender | zoom_out | fallen_trunks > blast_ring_center | scale through | CRATER: NONE |
