import React from "react";
import { Cloud } from "./parts/Cloud";
import { Lake } from "./parts/Lake";
import { Night } from "./parts/Night";
import { Pipes } from "./parts/Pipes";
import { Trigger } from "./parts/Trigger";

export const scenes: Record<string, React.FC> = { night: Night, lake: Lake, trigger: Trigger, cloud: Cloud, pipes: Pipes };
