import React from "react";
import { Blast } from "./Blast";
import { Child } from "./Child";
import { Far } from "./Far";
import { Gauge } from "./Gauge";
import { Waves } from "./Waves";
import { World } from "./World";

export const scenes: Record<string, React.FC> = { blast: Blast, gauge: Gauge, far: Far, world: World, waves: Waves, child: Child };
