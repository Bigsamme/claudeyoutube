import React, { useMemo } from "react";
import { AbsoluteFill, Freeze, OffthreadVideo, Sequence, getStaticFiles, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Captions, type Word } from "./Captions";
import type { Timing } from "./cues";
import { handoff, type Spots, spot, Whip } from "./Handoff";
import { graded, LensContext, LensDefs, LensGlass, type LensLook } from "./Lens";
import { ActContext } from "./Rig";
import { QaStage } from "./SafeZone";
import { beatAt, type Board, oneText } from "./storyboard";
import { type PresetName, turnWith } from "./Transitions";

type Scenes = Record<string, React.FC>;
/** Another look for the handoff INTO a scene: { proof: "crossZoom" }. It keeps the length and the anchor of the storyboard. */
export type Turns = Partial<Record<string, PresetName>>;

/** The acts of a storyboard. Between two acts that hold the same anchor the old picture runs on for some frames and is handed over (Handoff.tsx); without a common anchor it is a hard cut. */
const Acts: React.FC<{ board: Board; scenes: Scenes; spots?: Spots; lens?: LensLook; turns?: Turns }> = ({ board, scenes, spots, lens, turns }) => {
  const f = useCurrentFrame(), { width: W, height: H } = useVideoConfig(), Q = board.sequences;
  type Act = (typeof Q)[number];
  const turn = (a: Act | undefined, b: Act | undefined) => {
    const n = b?.enter.frames ?? 0; if (!a || !b || !n || f < b.from || f >= b.from + n) return null;
    const g = b.enter.anchor ?? "", u = (f - b.from + 1) / (n + 1), A = spot(spots, a.scene, g, f - a.from, W, H), B = spot(spots, b.scene, g, f - b.from, W, H), look = turns?.[b.scene];
    return look ? turnWith(look, u, A, B, W, H, b.enter.axis) : handoff(b.enter, u, A, B, W, H);
  };
  // the end of a looping film: the last picture flies into the very first one (after a zoom out it is the same view already and melts into it), one step short of it, so that frame 0 is the next step
  const n = board.loop ?? 0, first = Q[0], last = Q[Q.length - 1], back = n && f >= board.total - n ? (() => {
    const b0 = board.beats[0].continuity, z = board.beats[board.beats.length - 1].continuity, a = b0.entry_anchor ?? "", way = z.camera_axis?.startsWith("zoom") ? z.camera_axis : "zoom_in";
    return handoff({ kind: way === "zoom_out" ? "anchor_lock" : "scale_through", frames: n, anchor: a, axis: way }, (f - (board.total - n) + 1) / (n + 1), spot(spots, last.scene, z.exit_anchor ?? "", f - last.from, W, H), spot(spots, first.scene, a, 0, W, H), W, H);
  })() : null, First = scenes[first.scene];
  const now = Q.map((q, i) => ({ q, inn: turn(Q[i - 1], q), out: turn(q, Q[i + 1]) ?? (q === last ? back : null), tail: Q[i + 1]?.enter.frames ?? 0 })), blur = now.find((x) => x.inn)?.inn?.blur ?? [0, 0], fast = blur[0] + blur[1] > 0.8;
  return (
    <>
      <LensDefs look={lens} />
      {fast ? <Whip blur={blur} /> : null}
      <AbsoluteFill style={{ isolation: "isolate", filter: fast ? "url(#whip)" : undefined }}>
        {now.map(({ q, inn, out, tail }) => {
          const S = scenes[q.scene] as React.FC | undefined; if (!S || q.to <= q.from) return null;
          const media = beatAt(board, Math.max(q.from, Math.min(f, q.to - 1))).continuity.media_mode;
          return (
            <Sequence key={q.scene} name={q.scene} from={q.from} durationInFrames={q.to - q.from + tail} premountFor={45} style={{ zIndex: inn ? 2 : out ? (out.oldOnTop ? 3 : 1) : 0 }}>
              <ActContext.Provider value={{ board, scene: q.scene }}><AbsoluteFill style={{ ...graded(media), ...(inn ? inn.into : out ? out.out : {}) }}><S /></AbsoluteFill></ActContext.Provider>
            </Sequence>
          );
        })}
        {n && First ? (
          <Sequence name="loop" from={board.total - n} durationInFrames={n} premountFor={45} style={{ zIndex: 2 }}>
            <AbsoluteFill style={{ ...graded(board.beats[0].continuity.media_mode), ...(back?.into ?? {}) }}><Freeze frame={0}><ActContext.Provider value={{ board, scene: first.scene }}><First /></ActContext.Provider></Freeze></AbsoluteFill>
          </Sequence>
        ) : null}
      </AbsoluteFill>
    </>
  );
};

/** Captions, but only in the beats whose one text layer they are. */
const Spoken: React.FC<{ board: Board; words: Word[]; children: (words: Word[]) => React.ReactNode }> = ({ board, words, children }) => {
  const mine = useMemo(() => words.filter((w) => beatAt(board, w.s).text.layer === "caption"), [board, words]);
  return beatAt(board, useCurrentFrame()).text.layer === "caption" ? <>{children(mine)}</> : null;
};

/**
 * Whole film from a timing.json: one component per scene key in timing.cuts, each in its own Sequence (useCurrentFrame starts at 0 in every scene),
 * captions on top, wrapped for the QA gate. Missing scenes show as grey, so parts of a film can be built and tested alone.
 * over: drawn above the scenes on the film clock (gauges, grain). captionAccent: highlight colour. captionSize: px. captionBox: {left, width, top} px, to keep captions inside a platform safe area instead of the bottom band (set "zone" in qa.json too).
 * board: src/storyboard.json (night1/pipeline/continuity.py). It turns on: handoffs between acts that share an anchor, one text layer per beat (captions only in beats without a label of their own), and one lens for all media (Lens.tsx, so leave Grain out of `over`).
 * spots: where the anchors of each scene stand on screen, for the handoffs (rigSpots, Blender tracks or fixed points). lens: another colour temperature, vignette or grain for this film.
 * turns: another look for a handoff, by the scene it leads into (Transitions.tsx).
 * Without board everything is as it always was: hard cuts, captions all the time, no lens.
 */
export const Film: React.FC<{ timing: Timing; scenes: Scenes; over?: React.ReactNode; captionSize?: number; captionAccent?: string; captionBox?: { left: number; width: number; top: number }; board?: Board; spots?: Spots; lens?: LensLook; turns?: Turns }> = ({ timing, scenes, over, captionSize, captionAccent, captionBox, board, spots, lens, turns }) => {
  useMemo(() => { if (board) oneText(board); }, [board]);
  const { width, height } = useVideoConfig();
  const keys = Object.keys(timing.cuts).filter((k) => k !== "end");
  const captions = (words: Word[]) => <Captions words={words} size={captionSize ?? (height > width ? 92 : 60)} accent={captionAccent} top={captionBox?.top} box={captionBox} />;
  return (
    <QaStage>
      <AbsoluteFill style={{ background: "#808080" }}>
        {board ? <LensContext.Provider value={true}><Acts board={board} scenes={scenes} spots={spots} lens={lens} turns={turns} /><LensGlass look={lens} /></LensContext.Provider> : keys.map((k, i) => {
          const from = timing.cuts[k], to = i + 1 < keys.length ? timing.cuts[keys[i + 1]] : timing.total;
          const S = scenes[k] as React.FC | undefined;
          return S && to > from ? <Sequence key={k} name={k} from={from} durationInFrames={to - from} premountFor={45}><S /></Sequence> : null;
        })}
        {over}
        {board ? <Spoken board={board} words={timing.words}>{captions}</Spoken> : captions(timing.words)}
      </AbsoluteFill>
    </QaStage>
  );
};

/** Full-frame Blender clip public/plates/<name>.mp4, starting `offset` frames in. Until it is rendered, `fallback` (a CSS background) stands in. style: extra CSS such as filter or scale. */
export const Plate: React.FC<{ name: string; offset?: number; fallback?: string; style?: React.CSSProperties; rate?: number }> = ({ name, offset = 0, fallback = "linear-gradient(#5A6470,#1B1F26)", style, rate = 1 }) => {
  const { width, height } = useVideoConfig();
  const file = `plates/${name}.mp4`;
  if (!getStaticFiles().some((f) => f.name === file)) return <AbsoluteFill style={{ background: fallback, ...style }} />;
  return <OffthreadVideo src={staticFile(file)} trimBefore={offset} playbackRate={rate} muted style={{ position: "absolute", width, height, ...style }} />;
};

/** Darkens (or, with color, tints) the bottom of a busy plate so captions stay readable. */
export const CaptionShade: React.FC<{ strength?: number; color?: string }> = ({ strength = 0.5, color = "0,0,0" }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(${color},0) 68%, rgba(${color},${strength}) 88%, rgba(${color},${strength}) 100%)` }} />
);
