import { loadFont as loadSans } from "@remotion/google-fonts/Inter";
import { loadFont as loadSerif } from "@remotion/google-fonts/InstrumentSerif";

// Typography preset: Instrument Serif headlines, Inter 600 callouts.
const s = loadSerif("normal", { weights: ["400"], subsets: ["latin"] });
export const serif = s.fontFamily;
export const serifReady = s.waitUntilDone;
export const sans = loadSans("normal", { weights: ["600"], subsets: ["latin"] }).fontFamily;
