import React from "react";
import { Blobs, Lower } from "./D-blobs";
import { Field, Metal, Shadow } from "./D-core";
import { PlumeScene } from "./D-plume";

/** Scenes of part D, keyed by scene name in beats.txt. */
export const partD: Record<string, React.FC> = { lower: Lower, blobs: Blobs, plume: PlumeScene, metal: Metal, shadow: Shadow, field: Field };
