import React from "react";
import { Composition } from "remotion";
import { HybridContinuous } from "./HybridContinuous";

export const RemotionRoot: React.FC = () => (
  <Composition id="HybridContinuous" component={HybridContinuous} width={1080} height={1920} fps={30} durationInFrames={900} />
);
