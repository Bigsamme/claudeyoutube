import React from "react";
import { Composition } from "remotion";
import { SKY_FRAMES, SkyBlue } from "./SkyBlue";

export const Root: React.FC = () => (
  <Composition id="SkyBlue" component={SkyBlue} width={1080} height={1920} fps={30} durationInFrames={SKY_FRAMES} />
);
