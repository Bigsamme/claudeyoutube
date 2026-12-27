import React from "react";
import { Diamond } from "./C-diamond";
import { Slab } from "./C-slab";
import { Zone } from "./C-zone";

/** Scenes of part C, keyed by scene name in beats.txt. */
export const partC: Record<string, React.FC> = { diamond: Diamond, zone: Zone, slab: Slab };
