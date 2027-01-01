import type { TransitionPresentation, TransitionPresentationComponentProps } from "@remotion/transitions";
import React, { useId } from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { need, place } from "./Handoff";
import { clamp01, mix } from "./math";
import { aim, type Axis, type Pt } from "./storyboard";

// Three more ways from one picture to the next, on top of the handoffs of Handoff.tsx. All are plain CSS, so they render everywhere; the official ones of the same names need Chrome's experimental canvas.
// In a film: <Film turns={{ proof: "crossZoom" }}>. Length, anchor and direction then come from the storyboard and no frame of the voice moves.
// In a TransitionSeries of @remotion/transitions (loose clips without a voice; it shortens the timeline by every transition): presentation={crossZoom({ focus: [540, 800] })}.

export type PresetName = "blurSlide" | "crossZoom" | "zoomInOut";
export type Turn = { out: React.CSSProperties; into: React.CSSProperties; oldOnTop: boolean; blur: Pt };
const base = { transformOrigin: "0 0" }, ease = (u: number) => u * u * (3 - 2 * u);

/** u: 0..1 through the change. A, B: where the shared thing stands in the old and in the new picture.
 *  blurSlide: a short, very fast push along the axis; for the next thing on the same level. crossZoom: both rush towards the anchor and melt; for "and this is the real one". zoomInOut: into the anchor until it fills the frame, out of it in the other world; for a change of scale. */
export const turnWith = (name: PresetName, u: number, A: Pt, B: Pt, W: number, H: number, axis: Axis = "pan_right"): Turn => {
  const e = ease(clamp01(u)), P: Pt = [mix(A[0], B[0], e), mix(A[1], B[1], e)], fit = (Q: Pt, s: number) => place(P, Q, Math.max(s, need(Q, P, W, H))), peak = Math.sin(Math.PI * clamp01(u)) ** 2;
  if (name === "blurSlide") {
    const side = !axis.startsWith("tilt"), sign = axis === "pan_left" || axis === "tilt_up" ? -1 : 1, L = 0.34 * (side ? W : H) * sign, at = (d: number) => { const s = 1 + (2 * Math.abs(d)) / (side ? W : H); return `translate(${((side ? d : 0) - ((s - 1) * W) / 2).toFixed(2)}px, ${((side ? 0 : d) - ((s - 1) * H) / 2).toFixed(2)}px) scale(${s.toFixed(5)})`; };
    return { oldOnTop: false, blur: side ? [70 * peak, 0] : [0, 70 * peak], out: { ...base, transform: at(-L * e) }, into: { ...base, transform: at(L * (1 - e)), opacity: clamp01((u - 0.28) / 0.44) } };
  }
  if (name === "crossZoom") return { oldOnTop: false, blur: [9 * peak, 9 * peak], out: { ...base, transform: fit(A, 2.3 ** (e * 1.1)) }, into: { ...base, transform: fit(B, 1.75 ** (1 - e)), opacity: clamp01((u - 0.3) / 0.4) } };
  const near = 3.2 ** (1 - Math.abs(2 * e - 1)); return { oldOnTop: false, blur: [12 * peak, 12 * peak], out: { ...base, transform: fit(A, near) }, into: { ...base, transform: fit(B, near), opacity: clamp01((u - 0.42) / 0.16) } };
};

type Props = { name: PresetName; focus?: Pt; axis?: Axis };
const Shown: React.FC<TransitionPresentationComponentProps<Props>> = ({ children, presentationDirection, presentationProgress: u, passedProps: { name, focus, axis } }) => {
  const { width: W, height: H } = useVideoConfig(), id = useId().replace(/\W/g, ""), p = focus ?? aim(W, H), t = turnWith(name, u, p, p, W, H, axis), blurred = u > 0 && u < 1 && t.blur[0] + t.blur[1] > 0.8;
  return (
    <AbsoluteFill style={{ filter: blurred ? `url(#${id})` : undefined }}>
      {blurred ? <svg width={0} height={0} style={{ position: "absolute" }}><filter id={id} x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation={`${t.blur[0].toFixed(1)} ${t.blur[1].toFixed(1)}`} edgeMode="duplicate" /></filter></svg> : null}
      <AbsoluteFill style={presentationDirection === "entering" ? t.into : t.out}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};
const make = (name: PresetName) => (o: { focus?: Pt; axis?: Axis } = {}): TransitionPresentation<Props> => ({ component: Shown, props: { name, ...o } });
export const blurSlide = make("blurSlide"), crossZoom = make("crossZoom"), zoomInOut = make("zoomInOut");
