import React from "react";
import { Captions as Base } from "../../templates/remotion/Captions";
import { WORDS } from "./cues";

export const Captions: React.FC = () => <Base words={WORDS} top={1290} />;
