// Synthesizes a music bed and effects on exact frames, then ducks it under a voiceover. No samples, no licences.
//
//   const s = createSynth(totalFrames);            all times below are film frames at 30 fps; g is volume (0.05-0.4)
//   s.pad(from, to, [73.42, 110], 0.042)           sustained chord, notes in Hz
//   s.boom(f, g)   s.rise(from, to, g)             low hit; noise riser ending on a cut
//   s.pluck(f, hz, g, pan, decay)                  bell-like note
//   s.chirp(f, g, pan, topHz, lowHz, seconds)      downward sweep with echoes (bat call, UI blip)
//   s.whoosh(f, g, seconds)                       soft air sweep that peaks on f (an overlay sliding in)
//   s.hush(from, to)                              total silence of the bed (the breath before a twist)
//   s.add(f, seconds, (t) => sample, pan)          anything else
//   s.save("bed.wav");  mixVoice({ voice, bed, out, leadFrames, totalFrames })
import { Buffer } from "node:buffer";
import { execFileSync } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";
import { random } from "remotion";

const SR = 48000;
const TAU = Math.PI * 2;

export const createSynth = (total) => {
  const N = Math.round((SR * total) / 30);
  const L = new Float32Array(N);
  const R = new Float32Array(N);
  const noise = new Float32Array(SR * 4).map((_, i) => random(i + 1) * 2 - 1);
  const add = (frame, seconds, fn, pan = 0) => {
    const s0 = Math.round((frame / 30) * SR);
    const len = Math.floor(seconds * SR);
    const gl = Math.cos(((pan + 1) * Math.PI) / 4) * 1.2;
    const gr = Math.sin(((pan + 1) * Math.PI) / 4) * 1.2;
    for (let i = 0; i < len && s0 + i < N; i++) {
      const v = fn(i / SR, i, seconds);
      if (s0 + i < 0) continue;
      L[s0 + i] += v * gl;
      R[s0 + i] += v * gr;
    }
  };
  const boom = (f, g) => {
    let ph = 0;
    let lp = 0;
    add(f, 1.8, (t, i) => {
      ph += (TAU * (34 + 60 * Math.exp(-t * 7))) / SR;
      lp += 0.05 * (noise[i % noise.length] - lp);
      return (Math.sin(ph) * Math.exp(-t * 2.6) + lp * 1.6 * Math.exp(-t * 5)) * g;
    });
  };
  const rise = (from, to, g) => {
    let lp = 0;
    add(from, (to - from) / 30, (t, i, d) => {
      const k = t / d;
      lp += (0.01 + 0.35 * k * k) * (noise[i % noise.length] - lp);
      return lp * k * k * g * 2;
    });
  };
  const pluck = (f, hz, g, pan = 0, decay = 3) => add(f, 1.8, (t) => Math.sin(TAU * hz * t + 1.4 * Math.exp(-t * 7) * Math.sin(TAU * hz * 2.01 * t)) * Math.exp(-t * decay) * Math.min(1, t * 400) * g, pan);
  // A bat call brought down into human hearing: a fast downward sweep, plus fading repeats for space.
  const chirp = (f, g, pan = 0, top = 6200, low = 2100, len = 0.05) =>
    [1, 0.28, 0.12].forEach((k, n) => {
      let ph = 0;
      add(f + n * 3.1, len, (t, _i, d) => {
        const u = t / d;
        ph += (TAU * (low + (top - low) * (1 - u) ** 2)) / SR;
        return Math.sin(ph) * Math.sin(Math.PI * u) ** 0.7 * g * k;
      }, n ? pan * -0.8 : pan);
    });
  const pad = (from, to, notes, g) =>
    notes.forEach((hz, n) =>
      [-1, 1].forEach((side) =>
        add(from, (to - from) / 30 + 0.5, (t, _i, d) => {
          const env = Math.min(1, t / 0.5) * Math.min(1, (d - t) / 0.5);
          const h = hz * (1 + side * 0.0025);
          return (Math.sin(TAU * h * t) + 0.35 * Math.sin(TAU * 2 * h * t + n) + 0.1 * Math.sin(TAU * 3 * h * t)) * env * g * (0.85 + 0.15 * Math.sin(TAU * 0.4 * t + n));
        }, side * 0.7)));
  const whoosh = (f, g, sec = 0.5) => {
    let a = 0, b = 0;
    add(f - sec * 18, sec, (t, i, d) => {
      const u = t / d, w = noise[(i + 7919) % noise.length];
      a += (0.03 + 0.25 * Math.sin(Math.PI * u)) * (w - a);
      b += 0.02 * (a - b);
      return (a - b) * Math.sin(Math.PI * u ** 0.75) ** 2 * g * 2;
    });
  };
  const quiet = [];
  const hush = (from, to) => quiet.push([(from / 30) * SR, (to / 30) * SR]);
  const save = (file) => {
    for (const [a, b] of quiet) for (let i = Math.max(0, Math.floor(a)); i < Math.min(N, b); i++) {
      const k = Math.max(0, 1 - (i - a) / (SR * 0.06), 1 - (b - i) / (SR * 0.01)); // 60 ms down, 10 ms back
      L[i] *= k; R[i] *= k;
    }
    const buf = Buffer.alloc(44 + N * 4);
    buf.write("RIFF", 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write("WAVEfmt ", 8);
    buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
    buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
    buf.write("data", 36); buf.writeUInt32LE(N * 4, 40);
    for (let i = 0; i < N; i++) {
      const fade = Math.min(1, (N - i) / (SR * 0.9), (i + 1) / 200);
      buf.writeInt16LE(Math.round(Math.tanh(L[i]) * fade * 32000), 44 + i * 4);
      buf.writeInt16LE(Math.round(Math.tanh(R[i]) * fade * 32000), 46 + i * 4);
    }
    writeFileSync(file, buf);
  };
  return { add, boom, rise, pluck, chirp, pad, whoosh, hush, save };
};

/** Voice compressed and up front; the bed dips about 8 dB whenever it speaks. Out: -14 LUFS, -1.5 dBTP wav (YouTube/TikTok level).
 *  levelled: every voice clip is already compressed and at -14 LUFS (night1/pipeline/loudness.py), so the voice is only turned down to where the bed expects it. */
export const mixVoice = ({ voice, bed, out, leadFrames = 15, totalFrames, bedVolume = 0.62, levelled = false }) => {
  const sec = totalFrames / 30;
  const graph =
    `[0:a]aresample=48000,${levelled ? "volume=-2.9dB" : "highpass=f=75,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2.2"},adelay=${Math.round((leadFrames / 30) * 1000)},apad=whole_dur=${sec},pan=stereo|c0=c0|c1=c0,asplit[v][k];` +
    `[1:a]volume=${bedVolume}[b];[b][k]sidechaincompress=threshold=0.03:ratio=5:attack=15:release=260[d];[v][d]amix=inputs=2:normalize=0,atrim=0:${sec}[o]`;
  const pre = `${out}.pre.wav`;
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", voice, "-i", bed, "-filter_complex", graph, "-map", "[o]", "-c:a", "pcm_f32le", pre]);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", pre, "-af", "loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000", "-c:a", "pcm_s16le", out]);
  rmSync(pre);
};
