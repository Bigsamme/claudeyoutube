import React from "react";
import { Composition } from "remotion";
import { HybridSmart } from "./HybridSmart";

export const RemotionRoot: React.FC = () => (
  <Composition id="HybridSmart" component={HybridSmart} width={1080} height={1920} fps={30} durationInFrames={900} />
);
