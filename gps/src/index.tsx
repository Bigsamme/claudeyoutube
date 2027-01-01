import { Composition, registerRoot } from "remotion";
import { COMP, Film } from "./Film";
import { CHAPTERS, TOTAL } from "./kit/timing";

const size = { width: 1920, height: 1080, fps: 30 };
registerRoot(() => (
  <>
    <Composition id="Film" component={Film} durationInFrames={TOTAL} {...size} />
    {CHAPTERS.map((c) => <Composition key={c.id} id={c.id} component={COMP[c.id]} durationInFrames={c.frames} {...size} />)}
  </>
));
