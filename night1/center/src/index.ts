import { registerRoot } from "remotion";
import { film } from "./film";
import { partA } from "./parts/A";
import { partB } from "./parts/B";
import { partC } from "./parts/C";
import { partD } from "./parts/D";
import { partE } from "./parts/E";

registerRoot(film("Center", { ...partA, ...partB, ...partC, ...partD, ...partE }));
