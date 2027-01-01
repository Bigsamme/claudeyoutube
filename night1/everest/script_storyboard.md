# [NICHE_1] Mount Everest Would Vanish Down Here

2174 frames (72.5 s) at 30 fps. Voice: ElevenLabs "Todd". Times come from `src/timing.json`. Made from `beats.txt` by `night1/pipeline/voice.py`.

## Looks

| Scene | Starts | Backdrop and light | Why |
|---|---|---|---|
| `hook` | 0.0 s | a block of the ocean cut open in bright midday light: blue sky, sunlit surface, water that turns black towards the bottom | the whole question fits in one tall picture: a mountain above, a hole below |
| `stack` | 27.6 s | the dark summit below, water that brightens metre by metre up to the sunlit surface | things everybody knows, standing on the summit itself, say how much two kilometres is |
| `rise` | 41.6 s | an old harbour wall in low sun, clear green water | the size of a finger needs a place where a finger could be |
| `photo` | 52.4 s | the real photograph in its slate frame | the real mountain, right before its secret |
| `seabed` | 57.2 s | a warm clear sea full of light over a pale floor | the opposite of the black trench: this is where the mountain began |
| `payoff` | 68.5 s | the open block of ocean from the first picture, same light | the question is turned round, and time runs back into the first frame |

## Beats

| Time (frames) / Beat | Spoken voice line | On-screen visual action | Tool | Camera | From > to | Enters by | Text layer |
|---|---|---|---|---|---|---|---|
| 0:00.0 (0-101) `hook` 1 | Drop Mount Everest into this hole. It vanishes. | Mount Everest hangs in the sky over a black trench cut open in the sea floor, a ship as a dot between them; loose rocks already fall | Blender | zoom_in | hanging_everest > hanging_everest | opening | WILL IT FIT? |
| 0:03.4 (101-188) `hook` 2 | This is a simulation, but the hole is real. | down through the surface into the open trench | Blender | tilt_down | hanging_everest > trench_floor | camera | SIMULATION |
| 0:06.3 (188-387) `hook` 3 | So let go. Everest crashes into the sea and sinks into the Challenger Deep, the deepest place in the ocean. | back out: the mountain falls and goes into the sea, a ring of white water runs outwards | Blender | zoom_out | trench_floor > whole_view | camera | captions |
| 0:12.9 (387-535) `hook` 4 | One kilometer down, the last sunlight dies, and the mountain keeps falling. | closer: snow and rock turn from white to blue to black as they sink | Blender | zoom_in | whole_view > sinking_summit | camera | captions |
| 0:17.8 (535-662) `hook` 5 | Then it hits the bottom, almost eleven kilometers under the waves. | the foot strikes the floor, mud billows up on both sides, a ruler runs down from the surface | Blender | tilt_down | sinking_summit > trench_floor | camera | 10,935 m DOWN |
| 0:22.1 (662-831) `hook` 6 | So where did the summit go? There's no island. It's buried under two whole kilometers of water. | up along the drowned mountain to its tip, a ruler of water over it | Blender | tilt_up | trench_floor > summit_top | camera | WHERE'S THE SUMMIT? / 2 km OF WATER |
| 0:27.7 (831-965) `stack` 1 | Put the Burj Khalifa on top, the tallest building on Earth. Still underwater. | the tower lands on the summit, lights on, the camera climbs along it | Remotion rig | tilt_up | summit_top > first_tower | pan | captions |
| 0:32.2 (965-1047) `stack` 2 | Add a second one. Still underwater. | a second tower drops onto the first one's tip | Remotion rig | tilt_up | first_tower > second_tower | camera | captions |
| 0:34.9 (1047-1154) `stack` 3 | Now add the Eiffel Tower, and you're still about a hundred meters short. | the Eiffel Tower lands on top, a gap to the surface stays | Remotion rig | zoom_in | second_tower > eiffel_tip | camera | STILL 100 m SHORT |
| 0:38.5 (1154-1249) `stack` 4 | A ship could sail over the whole stack and never touch it. | the whole stack from the mountain to the waves, a ship passes over it | Remotion rig | zoom_out | eiffel_tip > water_line | camera | captions |
| 0:41.6 (1249-1410) `rise` 1 | But the highest mountain on Earth just fell into the sea. So the whole ocean has to rise, right? | the wall with its marks, the water laps at it, a dashed line at the old level | Remotion rig | zoom_in | water_line > water_line | scale through | captions |
| 0:47.0 (1410-1523) `rise` 2 | It does. By less than the width of your finger. | the water creeps up by a hair, a finger beside it is far thicker | Remotion rig | zoom_in | water_line > finger | camera | LESS THAN A FINGER |
| 0:50.8 (1523-1575) `rise` 3 | And here's the strangest part. | the camera sinks under the surface along the wall, everything goes quiet | Remotion rig | tilt_down | finger > under_water | camera | captions |
| 0:52.5 (1575-1717) `photo` 1 | Everest has been underwater before. Look at the real summit, the highest rock on Earth. | the real summit in morning light | Real picture | zoom_in | summit_rock > summit_rock | cut | captions |
| 0:57.2 (1717-1862) `seabed` 1 | It was once the floor of an ancient sea, and it still holds pieces of the animals that lived there, | the grey rock is a sea floor, sea lilies sway on it, trilobites crawl, shells lie about | Remotion rig | pan_right | summit_rock > sea_animals | scale through | captions |
| 1:02.1 (1862-1934) `seabed` 2 | more than four hundred million years ago. | pieces of them sink into the mud and turn into stone | Remotion rig | zoom_in | sea_animals > sea_animals | camera | OVER 400 MILLION / YEARS AGO |
| 1:04.5 (1934-2056) `seabed` 3 | Then India crashed into Asia, and the seabed went up into the sky. | the floor buckles between two continents and climbs out of the water into the sky until it is Everest | Remotion rig | zoom_out | sea_animals > new_peak | camera | captions |
| 1:08.5 (2056-2174) `payoff` 1 | So we didn't drown Mount Everest. We just put it back. | the mountain stands on the floor of the trench, small and dark under the bright sea; on the last words time runs back and it shoots up into the sky | Blender | zoom_out | new_peak > hanging_everest | scale through | captions |
