# [NICHE_2] This Jet Ran Out of Fuel Midair

2374 frames (79.1 s) at 30 fps. Voice: ElevenLabs "Strata voice". Times come from `src/timing.json`. Made from `beats.txt` by `night1/pipeline/voice.py`.

## Looks

| Scene | Starts | Backdrop and light | Why |
|---|---|---|---|
| `hook` | 0.0 s | low evening sun over a sea of clouds, white jet with a red tail, warm rim light | the impossible thing itself: an airliner far up with two dead engines |
| `cockpit` | 3.8 s | the dark flight deck against a glowing evening sky, two pilots from behind | from outside into the room where it has to be solved |
| `fuel` | 10.6 s | the same jet hours earlier on a sunny apron, cut open, blue sky, long shadows | rewind: how can this happen at all |
| `glide` | 24.5 s | real satellite pictures of Manitoba, dark lakes and green fields | where can it still get to |
| `camp` | 34.5 s | the airfield at eye level, golden evening, tents, campers, dry grass | the last calm minute on the ground |
| `deck` | 45.0 s | the flight deck again, the runway now stands in the glass | the only chance is about to be missed |
| `land` | 53.4 s | the same airfield from the air in the same golden light | the manoeuvre and the landing, one unbroken shot that stays with the jet |
| `payoff` | 73.7 s | the sea of clouds of the first picture, same low sun | back to the first picture, this time with fuel |

## Beats

| Time (frames) / Beat | Spoken voice line | On-screen visual action | Tool | Camera | From > to | Enters by | Text layer |
|---|---|---|---|---|---|---|---|
| 0:00.0 (0-58) `hook` 1 | Both engines just died. | the jet from the front quarter, big; the near engine coughs a last puff and its fan runs down | Blender | zoom_in | dead_engine > dead_engine | opening | BOTH ENGINES DEAD |
| 0:01.9 (58-120) `hook` 2 | And sixty-nine people are still up here. | along the lit cabin windows with heads behind them to the cockpit glass | Blender | pan_left | dead_engine > cockpit_glass | camera | captions |
| 0:04.0 (120-159) `cockpit` 1 | The screens go black. | screen after screen goes out, only four small dials stay lit | Remotion rig | zoom_in | cockpit_glass > dead_screens | scale through | captions |
| 0:05.3 (159-270) `cockpit` 2 | The pilots search the emergency manual for a landing without engines. | across to the open manual on the copilot's knees, pages fly over | Remotion rig | pan_right | dead_screens > flight_manual | camera | captions |
| 0:09.0 (270-322) `cockpit` 3 | But that page doesn't exist. | the page they need is blank, only a torn shadow of a jet without engines | Remotion rig | zoom_in | flight_manual > flight_manual | camera | NO SUCH PAGE |
| 0:10.7 (322-406) `fuel` 1 | So how does a brand-new jet run out of fuel? | the whole jet stands there new and shining, a fuel hose under the wing | Remotion rig | zoom_out | flight_manual > parked_jet | scale through | captions |
| 0:13.5 (406-449) `fuel` 2 | Its fuel gauges were dead. | into the nose: three fuel gauges, all blank | Remotion rig | zoom_in | parked_jet > blank_gauges | camera | FUEL: BLANK |
| 0:15.0 (449-542) `fuel` 3 | So the crew measured the tanks by hand, and did the math. | back to the wing, cut open: a mechanic pulls a measuring stick out of the tank | Remotion rig | pan_right | blank_gauges > wing_tank | camera | captions |
| 0:18.1 (542-669) `fuel` 4 | But this jet counts in kilograms, and the number on their paper was for pounds. | the same number stands on a sheet, a kilogram weight beside a pound weight less than half as big | Remotion rig | zoom_in | wing_tank > wing_tank | camera | KILOGRAMS / POUNDS |
| 0:22.3 (669-741) `fuel` 5 | They took off with half the fuel they needed. | the full tank they believed in is only a dashed ghost, the real fuel drops to half of it | Remotion rig | zoom_out | wing_tank > wing_tank | camera | HALF THE FUEL |
| 0:24.7 (741-795) `glide` 1 | Now it's a glider, and it's sinking. | the dead jet over lakes and forest, its reach is a circle that keeps shrinking | Remotion rig | zoom_out | wing_tank > gliding_jet | scale through | captions |
| 0:26.5 (795-831) `glide` 2 | Winnipeg is too far. | the circle ends far short of the city | Remotion rig | tilt_down | gliding_jet > winnipeg_city | camera | WINNIPEG: TOO FAR |
| 0:27.7 (831-957) `glide` 3 | But the copilot remembers an old air force base, where he used to serve. | up along the shore of the lake, a ring closes round a small airfield inside the circle | Remotion rig | tilt_up | winnipeg_city > old_airbase | camera | captions |
| 0:31.9 (957-1040) `glide` 4 | What he doesn't know? Its runway is a race track now. | the fall onto the real runways, one of them lights up amber | Remotion rig | zoom_in | old_airbase > old_runway | camera | captions |
| 0:34.7 (1040-1092) `camp` 1 | And today, there's a race. | down on the runway: a barrier in the middle, tyre marks, race cars at the side | Blender | zoom_in | old_runway > race_strip | scale through | RACE DAY |
| 0:36.4 (1092-1162) `camp` 2 | Families are camping right behind that runway. | tents, campers and people round a grill right behind the end of the runway | Blender | pan_right | race_strip > camp_tents | camera | captions |
| 0:38.7 (1162-1211) `camp` 3 | Kids are riding their bikes on it. | three kids on bikes roll out onto the concrete | Blender | pan_left | camp_tents > kids_on_bikes | camera | captions |
| 0:40.4 (1211-1355) `camp` 4 | And nobody hears a thing, because a jet without engines is almost silent. | the camera looks up over their heads: a jet hangs in the sky, coming straight at them without a sound | Blender | tilt_up | kids_on_bikes > silent_jet | camera | captions |
| 0:45.2 (1355-1413) `deck` 1 | Up in the cockpit, there's a new problem. | the pilots from behind, the dead screens, ahead the runway far too low in the glass | Remotion rig | zoom_out | silent_jet > runway_ahead | scale through | captions |
| 0:47.1 (1413-1466) `deck` 2 | They're too high, and too fast. | the wanted path is an amber line onto the runway, their own path shoots far over it | Remotion rig | zoom_in | runway_ahead > runway_ahead | camera | TOO HIGH / TOO FAST |
| 0:48.9 (1466-1515) `deck` 3 | And there's no second try. | the way round again is drawn and breaks off in the ground | Remotion rig | tilt_down | runway_ahead > captain_hands | camera | captions |
| 0:50.5 (1515-1605) `deck` 4 | But the captain has an odd hobby. He flies gliders. | up to the glass: the pale ghost of a slim glider sails beside them, tilted on one wing | Remotion rig | tilt_up | captain_hands > ghost_glider | camera | captions |
| 0:53.5 (1605-1691) `land` 1 | So he does something airliners almost never do. | from behind and above: the huge jet over the runway, still far too high | Blender | zoom_out | ghost_glider > jet_from_behind | scale through | captions |
| 0:56.4 (1691-1770) `land` 2 | He turns it sideways, and lets it drop. | one wing drops, the nose swings out to the side, the jet slides down like a lift | Blender | orbit | jet_from_behind > sliding_jet | camera | SIDEWAYS |
| 0:59.0 (1770-1831) `land` 3 | The wheels hit. Tires burst. | straight again at the last moment, the main wheels slam down, tyres smoke and burst | Blender | tilt_down | sliding_jet > main_wheels | camera | captions |
| 1:01.0 (1831-1939) `land` 4 | The front wheel folds, and the nose slams into the concrete. | forward along the belly: the nose wheel folds, the nose drops onto the concrete, sparks | Blender | pan_left | main_wheels > scraping_nose | camera | captions |
| 1:04.6 (1939-2004) `land` 5 | It looks like the end. | from low in front: a wall of sparks, the kids pedal for their lives | Blender | zoom_out | scraping_nose > jet_head_on | camera | captions |
| 1:06.8 (2004-2089) `land` 6 | But that scraping nose is the brake they needed. | close to the nose: it grinds, sparks fan out, the ground runs slower and slower | Blender | zoom_in | jet_head_on > scraping_nose | camera | THE NOSE IS THE BRAKE |
| 1:09.6 (2089-2157) `land` 7 | The jet stops just before the tents. | back behind the first tents: the nose comes to rest in front of them | Blender | zoom_out | scraping_nose > jet_and_tents | camera | captions |
| 1:11.9 (2157-2214) `land` 8 | All sixty-nine get out alive. | slides at the doors, the people stand on the concrete beside the jet with its tail in the air | Blender | zoom_in | jet_and_tents > people_out | camera | 69 OF 69 ALIVE |
| 1:13.8 (2214-2239) `payoff` 1 | And the jet? | the same jet over the clouds, both engines turning | Blender | orbit | whole_jet > whole_jet | cut | captions |
| 1:14.6 (2239-2374) `payoff` 2 | They fixed it, and it flew for almost twenty-five more years. With fuel. | it banks with both engines running, the camera closes in on the turning fan: the first picture again | Blender | zoom_in | whole_jet > dead_engine | camera | captions |
