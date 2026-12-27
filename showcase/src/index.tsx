import React from "react";
import { Composition, registerRoot } from "remotion";
import { Daylight } from "./Daylight";
import { DaylightFilm } from "./DaylightFilm";
import { Engine } from "./Engine";
import { EngineFilm } from "./EngineFilm";
import { Volcano } from "./Volcano";
import { VolcanoFilm } from "./VolcanoFilm";

const Root: React.FC = () => (
  <>
    {([["Daylight", Daylight], ["Engine", Engine], ["Volcano", Volcano]] as const).map(([id, C]) => (
      <Composition key={id} id={id} component={C} durationInFrames={1} fps={30} width={1080} height={1920} />
    ))}
    {([["DaylightFilm", DaylightFilm], ["EngineFilm", EngineFilm], ["VolcanoFilm", VolcanoFilm]] as const).map(([id, C]) => (
      <Composition key={id} id={id} component={C} durationInFrames={600} fps={30} width={1080} height={1920} />
    ))}
  </>
);
registerRoot(Root);
