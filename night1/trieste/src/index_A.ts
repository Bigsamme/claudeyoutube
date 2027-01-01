import { registerRoot } from "remotion";
import { film } from "./film";
import { scenes, spots } from "./A";

// only part A, so that a half-written neighbour cannot stop your stills
registerRoot(film(scenes, spots));
