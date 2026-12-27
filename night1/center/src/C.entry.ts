import { registerRoot } from "remotion";
import { film } from "./film";
import { partC } from "./parts/C";

registerRoot(film("CenterC", partC));
