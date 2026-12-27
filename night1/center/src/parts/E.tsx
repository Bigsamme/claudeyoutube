import React from "react";
import { Flip } from "./E-flip";
import { Gold } from "./E-gold";
import { Ball, Inner, Lehmann } from "./E-core";
import { Center, Tunnel } from "./E-center";
import { Home } from "./E-home";

/** Scenes of part E, keyed by scene name in beats.txt. */
export const partE: Record<string, React.FC> = { flip: Flip, gold: Gold, inner: Inner, lehmann: Lehmann, ball: Ball, center: Center, tunnel: Tunnel, home: Home };
