import React from "react";
import { Composition } from "remotion";
import { Kola } from "./Kola";
import timing from "./timing.json";

export const Root: React.FC = () => (
  <Composition id="Kola" component={Kola} width={1080} height={1920} fps={30} durationInFrames={timing.total} />
);
