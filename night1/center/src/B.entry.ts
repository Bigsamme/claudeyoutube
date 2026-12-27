import { registerRoot } from "remotion";
import { film } from "./film";
import { partB } from "./parts/B";

registerRoot(film("CenterB", partB));
