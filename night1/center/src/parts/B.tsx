import React from "react";
import { Mantle } from "./B-mantle";
import { Crust } from "./B-crust";
import { Heat } from "./B-heat";
import { Moho } from "./B-moho";
import { Mohole } from "./B-mohole";

/** Scenes of part B, keyed by scene name in beats.txt. */
export const partB: Record<string, React.FC> = { moho: Moho, mohole: Mohole, crust: Crust, mantle: Mantle, heat: Heat };
