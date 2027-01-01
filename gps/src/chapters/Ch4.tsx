import React from "react";
import { Gravity } from "./ch4/Gravity";
import { Proof } from "./ch4/Proof";
import { Speed } from "./ch4/Speed";

/** Chapter 4, Einstein in orbit. Scenes stack in time order: later ones fade in over earlier ones. */
export const Ch4: React.FC = () => <><Speed /><Gravity /><Proof /></>;
