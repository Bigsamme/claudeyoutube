import React from "react";
import { Dry } from "./Dry";
import { Gap } from "./Gap";
import { Shrink } from "./Shrink";
import { Flood } from "./Flood";
import { Doubt } from "./Doubt";

export const scenes: Record<string, React.FC> = { dry: Dry, gap: Gap, shrink: Shrink, flood: Flood, doubt: Doubt };
