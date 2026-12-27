import React from "react";
import { Apple } from "./A-apple";
import { Kola, Trench } from "./A-deep";
import { Mine, Soil } from "./A-dig";
import { Go, Planet } from "./A-open";
import { Preview } from "./A-preview";
import { Quakes } from "./A-quakes";

/** Scenes of part A, keyed by scene name in beats.txt. */
export const partA: Record<string, React.FC> = { planet: Planet, go: Go, preview: Preview, soil: Soil, mine: Mine, trench: Trench, kola: Kola, apple: Apple, quakes: Quakes };
