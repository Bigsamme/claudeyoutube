import { registerRoot } from "remotion";
import { film } from "./film";
import { partE } from "./parts/E";

registerRoot(film("CenterE", partE));
