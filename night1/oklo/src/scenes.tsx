import React from "react";
import { Clue } from "./Clue";
import { Cycle } from "./Cycle";
import { Hook } from "./Hook";
import { Late } from "./Late";
import { Mine } from "./Mine";
import { Power } from "./Power";
import { Recipe } from "./Recipe";
import { Waste } from "./Waste";

export const scenes: Record<string, React.FC> = { hook: Hook, clue: Clue, mine: Mine, recipe: Recipe, cycle: Cycle, power: Power, waste: Waste, late: Late };
