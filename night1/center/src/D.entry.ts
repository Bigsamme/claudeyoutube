import { registerRoot } from "remotion";
import { film } from "./film";
import { partD } from "./parts/D";

registerRoot(film("CenterD", partD));
