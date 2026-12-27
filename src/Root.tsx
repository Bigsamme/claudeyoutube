import React from "react";
import { Composition, Folder } from "remotion";
import { BorrowedKey } from "./BorrowedKey";
import { Body } from "./scenes/Body";
import { Brain } from "./scenes/Brain";
import { Close } from "./scenes/Close";
import { Hook } from "./scenes/Hook";
import { Lock } from "./scenes/Lock";
import { Memory } from "./scenes/Memory";
import { Molecule } from "./scenes/Molecule";
import { Onset } from "./scenes/Onset";
import { Time } from "./scenes/Time";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="BorrowedKey" component={BorrowedKey} width={1080} height={1920} fps={30} durationInFrames={900} />
    <Folder name="Scenes">
      <Composition id="Hook" component={Hook} width={1080} height={1920} fps={30} durationInFrames={60} />
      <Composition id="Molecule" component={Molecule} width={1080} height={1920} fps={30} durationInFrames={60} />
      <Composition id="Lock" component={Lock} width={1080} height={1920} fps={30} durationInFrames={120} />
      <Composition id="Brain" component={Brain} width={1080} height={1920} fps={30} durationInFrames={180} />
      <Composition id="Time" component={Time} width={1080} height={1920} fps={30} durationInFrames={120} />
      <Composition id="Memory" component={Memory} width={1080} height={1920} fps={30} durationInFrames={60} />
      <Composition id="Body" component={Body} width={1080} height={1920} fps={30} durationInFrames={120} />
      <Composition id="Onset" component={Onset} width={1080} height={1920} fps={30} durationInFrames={120} />
      <Composition id="Close" component={Close} width={1080} height={1920} fps={30} durationInFrames={60} />
    </Folder>
  </>
);
