import React from "react";
import { Tiny } from "./Tiny";
import { Soft } from "./Soft";
import { Growth } from "./Growth";
import { Found } from "./Found";
import { Danger } from "./Danger";
import { Water } from "./Water";

export const scenes: Record<string, React.FC> = { tiny: Tiny, soft: Soft, growth: Growth, found: Found, danger: Danger, water: Water };
