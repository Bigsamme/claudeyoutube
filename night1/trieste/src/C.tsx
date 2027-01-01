import type React from "react";
import type { Spots } from "../../../templates/remotion/Handoff";
import { camera } from "../../../templates/remotion/Rig";
import type { World } from "../../../templates/remotion/storyboard";
import { Cup, CUP } from "./C_cup";
import { FIELD, FieldAct } from "./C_field";
import { Later, LATER } from "./C_later";
import { MAP, TrenchMap } from "./C_map";
import { Plastic, PLASTIC } from "./C_plastic";
import { Sounding, SOUNDING } from "./C_sounding";
import { TRENCH, Trench } from "./C_trench";
import { board } from "./film";

export const scenes: Record<string, React.FC> = { trench: Trench, map: TrenchMap, sounding: Sounding, cup: Cup, later: Later, plastic: Plastic, field: FieldAct };
/** like rigSpots, but with each act's own `ease`, so that the anchors are where the Rig really shows them */
const at = (scene: string, world: World, ease?: number): Spots => ({ [scene]: (a, f) => { if (!world[a]) return undefined; const p = camera(board, scene, world, f, board.size[0], board.size[1], ease).at(a); return [p.x, p.y]; } });
export const spots: Spots = { ...at("trench", TRENCH), ...at("map", MAP, 0.95), ...at("sounding", SOUNDING, 0.95), ...at("cup", CUP), ...at("later", LATER, 0.9), ...at("plastic", PLASTIC), ...at("field", FIELD) };
