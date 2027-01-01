import React from "react";
import { Clue } from "./Clue";
import { Down } from "./Down";
import { End, Fade } from "./Fade";
import { Hook } from "./Hook";
import { Size } from "./Size";
import { Story } from "./Story";

export const scenes: Record<string, React.FC> = { hook: Hook, size: Size, story: Story, clue: Clue, down: Down, fade: Fade, outro: End };
