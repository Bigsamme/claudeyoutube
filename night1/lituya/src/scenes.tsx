import React from "react";
import { Hook, Size } from "./Hook";
import { Lab } from "./Lab";
import { Others, Over, Scar } from "./Over";
import { Quake } from "./Quake";
import { Rock } from "./Rock";
import { Wave } from "./Wave";
export const scenes: Record<string, React.FC> = { hook: Hook, size: Size, quake: Quake, rock: Rock, lab: Lab, wave: Wave, over: Over, others: Others, scar: Scar };
