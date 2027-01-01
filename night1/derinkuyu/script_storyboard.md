# He Broke One Wall and Found a City

2365 frames (78.8 s) at 30 fps. Voice: ElevenLabs "Strata voice". Times come from `src/timing.json`. Made from `beats.txt` by `night1/pipeline/voice.py`.

## Looks

| Scene | Starts | Backdrop and light | Why |
|---|---|---|---|
| `hook` | 0.0 s | a small stone house at dusk, the ground under it cut open, amber lamps in hundreds of carved rooms | the impossible thing itself: an ordinary house, a city under it |
| `wall` | 2.7 s | the basement from the side, one bare bulb, whitewashed stones; behind the wall black rooms in brown tuff | the man, at eye level, is the way into the story |
| `depth` | 14.0 s | the 3D city again, dusk above, lamps lighting level after level | the depth only lands when the camera falls through all of it |
| `rooms` | 23.3 s | lamp-lit rooms from the side, honey-coloured tuff, chisel marks | life in detail, before the reason for it |
| `raid` | 34.8 s | the plain at dusk, red sky, rock cones; below it the tunnel in the dark | the answer: fear, told from outside, then from inside |
| `air` | 55.2 s | the 3D city, still dusk above, blue air in the shafts | the engineering surprise: it breathes |

## Beats

| Time (frames) / Beat | Spoken voice line | On-screen visual action | Tool | Camera | From > to | Enters by | Text layer |
|---|---|---|---|---|---|---|---|
| 0:00.0 (0-88) `hook` 1 | This basement wall is hiding a city. | the house on top and the glowing city under it fill the frame; the camera pushes into the basement and its left wall | Blender | zoom_in | whole_city > basement_wall | opening | UNDER THIS HOUSE |
| 0:02.9 (88-203) `wall` 1 | In nineteen sixty-three, a man in Turkey is fixing up his house | a man in shirt sleeves swings a sledgehammer at the basement wall | Blender | zoom_in | basement_wall > basement_wall | scale through | captions |
| 0:06.8 (203-250) `wall` 2 | when he knocks right through it. | the wall bursts, stones fall, his bulb throws light into the dark | Blender | pan_left | basement_wall > dark_room | camera | captions |
| 0:08.3 (250-334) `wall` 3 | Behind the wall is a room he has never seen. | the light reaches a carved room with niches | Blender | pan_left | dark_room > second_room | camera | captions |
| 0:11.1 (334-430) `wall` 4 | Behind that room, another one. And another. | the next room and the next, always darker, a stairway goes down | Blender | pan_left | second_room > stairs_down | camera | captions |
| 0:14.3 (430-539) `depth` 1 | So people start digging. The tunnels go down, and down again, | down the first stairs, the lamps come on level by level | Blender | tilt_down | stairs_down > middle_levels | pan | captions |
| 0:18.0 (539-577) `depth` 2 | for eighteen levels. | on down to the lowest hall | Blender | tilt_down | middle_levels > lowest_hall | camera | 18 LEVELS |
| 0:19.2 (577-705) `depth` 3 | Lower the Statue of Liberty in here, and little more than her torch would stick out. | the camera rises back until everything is in sight; the statue stands as a ghost in the hill, only torch and arm above the house roofs | Blender | zoom_out | lowest_hall > whole_city | camera | 280 FEET DEEP |
| 0:23.5 (705-827) `rooms` 1 | But this is no cave. Somebody cut every single room by hand. | a chisel cuts the last corner of a room, chips fall | Blender | zoom_in | whole_city > chisel_wall | scale through | captions |
| 0:27.6 (827-892) `rooms` 2 | Kitchens. Stables full of animals. | past a woman at a clay oven, smoke in the vent, to sheep and a cow at a stone trough | Blender | pan_right | chisel_wall > stable | camera | captions |
| 0:29.7 (892-950) `rooms` 3 | Wine presses. Even churches. | past a man treading grapes, the juice runs into the vat, to a vaulted hall with a cross cut in the rock | Blender | pan_right | stable > church | camera | captions |
| 0:31.7 (950-1056) `rooms` 4 | There was space for up to twenty thousand people. | the camera pulls back: room beside room, level under level, full of people | Blender | zoom_out | church > full_city | camera | UP TO 20,000 PEOPLE |
| 0:35.2 (1056-1144) `raid` 1 | Who builds a whole city where the sun never shines? | the lit city shrinks under a dark, empty plain; then dust on the horizon | Blender | tilt_up | full_city > empty_plain | scale through | captions |
| 0:38.1 (1144-1268) `raid` 2 | People who were being hunted. For centuries, armies kept raiding this land. | a line of riders with torches rises out of the dust | Blender | zoom_in | empty_plain > riders | camera | captions |
| 0:42.3 (1268-1388) `raid` 3 | So when the riders came, entire villages vanished into the ground. | families with sheep and bundles run to a hole in the ground and climb down; the plain is empty | Blender | pan_right | riders > hole_in_ground | camera | captions |
| 0:46.3 (1388-1463) `raid` 4 | And if you followed them down, you met this. | down the narrow tunnel behind them, a soldier's torch lights the way | Blender | tilt_down | hole_in_ground > stone_door | camera | captions |
| 0:48.8 (1463-1550) `raid` 5 | A giant stone wheel, rolled across the tunnel. | three people inside roll a stone wheel across the tunnel | Blender | zoom_in | stone_door > stone_door | camera | captions |
| 0:51.7 (1550-1606) `raid` 6 | From the inside, it moved. | seen from the inside it moves with one push of a pole | Blender | zoom_in | stone_door > stone_door | camera | OPENS FROM INSIDE |
| 0:53.5 (1606-1663) `raid` 7 | From your side, it didn't. | the soldiers push with all their weight, the wheel does not move | Blender | pan_left | stone_door > soldiers | camera | captions |
| 0:55.4 (1663-1770) `air` 1 | But thousands of people in a sealed hole need air. | the full lit city from close, people in every room | Blender | zoom_out | middle_levels > shaft | cut | captions |
| 0:59.0 (1770-1917) `air` 2 | So they cut more than fifty shafts to the surface, and the whole city could breathe. | light blue air streams down the shafts and spreads through the rooms | Blender | zoom_out | shaft > whole_city | camera | 50+ AIR SHAFTS |
| 1:03.9 (1917-2061) `air` 3 | Then, in nineteen twenty-three, its last people were forced to leave the country. | small figures leave over the plain with their bundles | Blender | zoom_in | whole_city > surface_road | camera | captions |
| 1:08.7 (2061-2157) `air` 4 | The lamps went out, and the city was forgotten. | the lamps go out from the lowest level to the top | Blender | zoom_out | surface_road > whole_city | camera | captions |
| 1:11.9 (2157-2258) `air` 5 | For forty years, families cooked dinner right on top of it. | only the kitchen window of the house is lit, black below it | Blender | zoom_in | whole_city > house_window | camera | captions |
| 1:15.3 (2258-2365) `air` 6 | Until one man picked up a hammer, and hit this wall. | into the open basement: the man swings, and on the last word the wall bursts and light falls into the dark; then the film is back at its first picture | Blender | zoom_in | house_window > basement_wall | camera | captions |
