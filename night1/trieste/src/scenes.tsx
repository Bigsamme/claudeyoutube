import type { Spots } from "../../../templates/remotion/Handoff";
import * as A from "./A";
import * as B from "./B";
import * as C from "./C";
import * as D from "./D";

export const scenes: Record<string, React.FC> = { ...A.scenes, ...B.scenes, ...C.scenes, ...D.scenes };
/** where the anchors of every scene stand on screen, for the handoffs */
export const spots: Spots = { ...A.spots, ...B.spots, ...C.spots, ...D.spots };
