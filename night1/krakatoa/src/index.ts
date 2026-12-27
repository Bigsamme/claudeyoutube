import { registerRoot } from "remotion";
import { film } from "./film";
import { scenes } from "./scenes";

registerRoot(film(scenes));
