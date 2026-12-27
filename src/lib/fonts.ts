import { loadFont as loadSerif } from "@remotion/google-fonts/InstrumentSerif";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";

const serifFont = loadSerif("normal", { weights: ["400"], subsets: ["latin"] });
const monoFont = loadMono("normal", { weights: ["500"], subsets: ["latin"] });

export const serif = serifFont.fontFamily;
export const mono = monoFont.fontFamily;
export const serifReady = serifFont.waitUntilDone;
