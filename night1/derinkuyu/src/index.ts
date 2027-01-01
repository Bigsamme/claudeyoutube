import { registerRoot } from "remotion";
import { film } from "./film";
import { scenes, spots } from "./scenes";

registerRoot(film(scenes, spots));
