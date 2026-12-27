// Music bed for SkyBlue: a soft pad that warms for the sunset, plucks on each scene change. Writes sky/public/bed.wav.
import { createSynth } from "../../templates/audio/synth.mjs";

const s = createSynth(900);
s.pad(0, 720, [146.83, 220, 293.66, 369.99], 0.04); // D major, open daylight
s.pad(700, 900, [130.81, 196, 261.63, 329.63], 0.045); // C major, warmer for the sunset
[0, 150, 330, 540, 720].forEach((f, i) => s.pluck(f + 20, [587.33, 659.25, 739.99, 880, 523.25][i], 0.12, i % 2 ? 0.3 : -0.3, 1.6));
s.rise(300, 330, 0.06);
s.boom(720, 0.2);
s.save("sky/public/bed.wav");
