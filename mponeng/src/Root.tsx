import React from "react";
import { Composition } from "remotion";
import { Mponeng } from "./Mponeng";
import timing from "./timing.json";

export const Root: React.FC = () => (
  <Composition id="Mponeng" component={Mponeng} width={1080} height={1920} fps={30} durationInFrames={timing.total} />
);
