import React from "react";
import { Composition, registerRoot } from "remotion";
import { film } from "./film";
import { Kit } from "./kit";
import { scenes, spots } from "./scenes";

const Film = film(scenes, spots);
registerRoot(() => React.createElement(React.Fragment, null, React.createElement(Film), React.createElement(Composition, { id: "Kit", component: Kit, durationInFrames: 1080, fps: 30, width: 1080, height: 1920 })));
