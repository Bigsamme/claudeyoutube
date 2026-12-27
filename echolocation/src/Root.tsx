import React from "react";
import { Composition } from "remotion";
import { TOTAL } from "./data";
import { Echolocation } from "./Echolocation";

export const RemotionRoot: React.FC = () => (
  <Composition id="Echolocation" component={Echolocation} width={1080} height={1920} fps={30} durationInFrames={TOTAL} />
);
