# The Blast That Left No Crater

2021 frames (67.4 s) at 30 fps. Voice: ElevenLabs "Todd". Times come from `src/timing.json`. Made from `beats.txt` by `night1/pipeline/voice.py`.

## Looks

| Scene | Starts | Backdrop and light | Why |
|---|---|---|---|
| `hook` | 0.0 s | a green summer forest from the air, clear light, amber ring in the middle | the strangest picture first: a star of fallen trees with nothing in its middle |
| `scale` | 2.5 s | the same forest as a drawn map in the greens of summer, white clouds between it and the camera | the size only lands when a city lies on the same ground |
| `witness` | 7.5 s | a log house at the edge of the taiga, clear early morning, the light comes from behind the far hills | one person at human scale makes the distance and the heat real |
| `midnight` | 17.9 s | London by the river, the whole sky glows pale green and rose although the clock says twelve | the strangest side effect needs a place everybody knows |
| `evidence` | 22.9 s | the same forest in 1927: silver dead wood, pale sky, patches of snow | cold and still, so the standing trunks come as a surprise |
| `mechanism` | 36.3 s | one clear cut through ground and sky, from a pit in the swamp up to eight kilometres | the answer is a height, so the picture is one tall world: down into the pit first, then all the way up |
| `photo` | 59.2 s | the real black and white photograph in its slate frame | right after the reconstruction the real thing |
| `payoff` | 63.0 s | the green forest from the air again, clear light | the question is answered, and the picture leads back into the first frame |

## Beats

| Time (frames) / Beat | Spoken voice line | On-screen visual action | Tool | Camera | From > to | Enters by | Text layer |
|---|---|---|---|---|---|---|---|
| 0:00.0 (0-81) `hook` 1 | This blast left no crater. How? | the star of fallen trees from above, the shock wave still racing outwards; an amber ring closes round the middle that stayed up | Blender | zoom_in | blast_ring_center > blast_ring_center | opening | NO CRATER / ? |
| 0:02.7 (81-143) `scale` 1 | Siberia, nineteen oh eight. | out of the ring: the camera rises through the clouds, the star of fallen trees shrinks in an endless forest | Remotion rig | zoom_out | blast_ring_center > flattened_area | scale through | SIBERIA, 1908 |
| 0:04.8 (143-230) `scale` 2 | One explosion flattens a forest bigger than London. | the front lays the trees down up to the butterfly-shaped edge, then London's outline is drawn on the same ground at the same scale | Remotion rig | zoom_out | flattened_area > flattened_area | camera | 830 SQ MI / LONDON, 607 SQ MI |
| 0:07.7 (230-309) `witness` 1 | Forty miles away, a farmer is sitting on his porch. | from the far hills back to a log house: a farmer sits on the porch steps, a dashed amber line measures the distance to the hills | Remotion rig | zoom_out | flattened_area > farmer_porch | scale through | captions |
| 0:10.3 (309-396) `witness` 2 | Suddenly he's so hot, it feels like his shirt is on fire. | a white fire climbs behind the hills, the light turns everything orange, heat shimmers off his shirt | Remotion rig | zoom_in | farmer_porch > farmer_porch | camera | captions |
| 0:13.2 (396-465) `witness` 3 | Then the shock wave throws him to the ground. | the wall of air bends the trees one after the other, the window bursts, he is thrown off the steps into the grass | Remotion rig | pan_right | farmer_porch > thrown_farmer | camera | captions |
| 0:15.5 (465-540) `witness` 4 | And that night, the sky won't go dark. | the camera looks up from the grass: evening falls in seconds, but the sky stays bright, pale green and rose with silver clouds | Remotion rig | tilt_up | thrown_farmer > glowing_sky | camera | captions |
| 0:18.0 (540-601) `midnight` 1 | Thousands of miles away, in London, | the same glowing sky, the camera sinks along a clock tower by the river: both hands stand on twelve | Remotion rig | tilt_down | glowing_sky > clock_tower | pan | captions |
| 0:20.0 (601-692) `midnight` 2 | people can read a newspaper outside. At midnight. | past the tower to the wall by the river: a woman reads a newspaper without a lamp, the street lamp beside her is dark | Remotion rig | zoom_in | clock_tower > newspaper | camera | captions |
| 0:23.1 (692-771) `evidence` 1 | Whatever did this must have left a giant hole. | flight over the dead forest: the crater they hope for stands as an amber ghost in the real ground of the middle | Blender | zoom_in | flattened_area > flattened_area | cut | EXPECTED CRATER |
| 0:25.7 (771-861) `evidence` 2 | But it takes scientists nineteen years to get there. | on towards the middle, the ghost thins to a dashed rim | Blender | zoom_in | flattened_area > fallen_rows | camera | 19 YEARS LATER |
| 0:28.7 (861-998) `evidence` 3 | For miles and miles, the fallen trees all point away from one single spot. | amber arrows run along the fallen trunks, all away from the middle | Blender | zoom_in | fallen_rows > blast_center | camera | captions |
| 0:33.3 (998-1056) `evidence` 4 | And right on that spot? No hole. | the ghost of the crater lights up once more and dissolves: solid ground | Blender | zoom_in | blast_center > blast_center | camera | captions |
| 0:35.2 (1056-1096) `evidence` 5 | The trees are still standing. | the camera sinks to eye level between bare trunks that stand like poles, two explorers walk in | Blender | tilt_up | blast_center > standing_trunks | camera | captions |
| 0:36.5 (1096-1171) `mechanism` 1 | So they search the swamp, and find a round pit. | the row of bare trunks from the side, the ground is cut open: between them a round pit full of dark water | Remotion rig | zoom_in | standing_trunks > swamp_pit | scale through | captions |
| 0:39.0 (1171-1262) `mechanism` 2 | They drain it. At the bottom sits an old tree stump. | the water sinks and runs off through a trench; an old stump with its roots still in the ground comes out of it | Remotion rig | zoom_in | swamp_pit > tree_stump | camera | captions |
| 0:42.1 (1262-1337) `mechanism` 3 | Nothing ever landed here. | an amber line closes round the stump, the layers of ground under it run on without a break | Remotion rig | zoom_in | tree_stump > tree_stump | camera | captions |
| 0:44.6 (1337-1394) `mechanism` 4 | Because it never hit the ground. | out of the pit, up a ruler into the sky; a glowing trail comes in and stops high above the ground | Remotion rig | zoom_out | tree_stump > burst_point | camera | captions |
| 0:46.5 (1394-1480) `mechanism` 5 | Most likely, a space rock the size of an apartment building | into the head of the trail: the rock, and beside it the pale ghost of an apartment building at the same scale | Remotion rig | zoom_in | burst_point > space_rock | camera | captions |
| 0:49.3 (1480-1529) `mechanism` 6 | burst about five miles up. | it bursts; the camera is thrown back until the ruler shows how high, next to the ghost of Everest | Remotion rig | zoom_out | space_rock > burst_point | camera | 5 MILES UP / EVEREST |
| 0:51.0 (1529-1607) `mechanism` 7 | Straight below, the blast came down like a hammer. | down with the wave: it comes straight from above and hits the tree line | Remotion rig | zoom_in | burst_point > stripped_trunks | camera | captions |
| 0:53.6 (1607-1684) `mechanism` 8 | It stripped the branches, but left the trunks upright. | the branches fly off every tree, the trunks hold | Remotion rig | zoom_in | stripped_trunks > stripped_trunks | camera | captions |
| 0:56.1 (1684-1783) `mechanism` 9 | Everywhere else, it hit from the side, and the trees fell outward. | the same camera glides on along the tree line: here the wave comes from the side and the trees topple outwards one after the other | Remotion rig | pan_right | stripped_trunks > fallen_trunks | camera | captions |
| 0:59.4 (1783-1896) `photo` 1 | This is the real forest, twenty-one years later. Still flat. | the real photo of 1929: trunks lying side by side, all in one direction | Real picture | match_cut | fallen_trunks > fallen_trunks | anchor lock | captions |
| 1:03.2 (1896-1956) `payoff` 1 | The biggest impact in recorded history | out of the photo into the star from above, the amber ring closes round the untouched middle | Blender | zoom_out | fallen_trunks > blast_ring_center | scale through | captions |
| 1:05.2 (1956-2021) `payoff` 2 | never even landed. | time runs back into the first frame of the film | Blender | zoom_out | blast_ring_center > blast_ring_center | camera | CRATER: NONE |
