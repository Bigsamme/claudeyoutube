import { registerRoot } from "remotion";
import { film } from "./film";
import { partA } from "./parts/A";

registerRoot(film("CenterA", partA));
