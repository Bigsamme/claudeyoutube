import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { sans, serif } from "../../../templates/remotion/fonts";
import { Svg } from "../../../templates/remotion/Hud";
import { hit, ramp, springAt } from "../../../templates/remotion/math";
import { Tag } from "../../../templates/remotion/Type";
import { ThemeContext, makeTheme } from "../../../templates/remotion/theme";
import { cue } from "../cues";

// Rumour vs science: dark-red tabloid card and scream waveform, FAKE stamp, then a calm clean turn to what was really found.
const RED = "#3A0A0C";
const NEWS = "#E6DCC6";
const STAMP = "#E0241B";

export const Myth: React.FC<{ d: number }> = () => {
  const f = useCurrentFrame();
  const tStory = cue("myth", "story");
  const tHell = cue("myth", "hell");
  const tScream = cue("myth", "screams");
  const tFake = cue("myth", "faked");
  const tTrue = cue("myth", "stranger");

  const card = springAt(f, tStory - 6, 14, 120);
  const head = springAt(f, tHell - 2, 11, 220);
  const wave = ramp(f, tScream - 2, tScream + 10);
  const stamp = springAt(f, tFake - 2, 10, 260);
  const thud = hit(f, tFake - 2, 5);
  const calm = ramp(f, tTrue - 10, tTrue + 14);
  const dark = makeTheme({ bg: RED, accent: "#FF6B5E" });
  const light = makeTheme({ bg: "#E4EEF0", accent: "#0F6E7A", ink: "#14262B" });

  const amp = (i: number) => {
    const n = random(`w${i}-${Math.floor(f / 2)}`);
    const env = 0.35 + 0.65 * Math.abs(Math.sin(i * 0.09 + f * 0.05));
    return n * env;
  };

  return (
    <>
      <ThemeContext.Provider value={dark}>
        <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 38%, #6E1418, ${RED} 60%, #1C0405)`, translate: `${thud * 10}px ${thud * -6}px` }}>
          {/* newspaper card */}
          <div
            style={{
              position: "absolute", left: 80, right: 80, top: 230, height: 660, background: NEWS, borderRadius: 6,
              boxShadow: "0 30px 70px rgba(0,0,0,0.5)", rotate: `${-3 + 3 * (1 - card)}deg`, translate: `0px ${(1 - card) * 900}px`, overflow: "hidden",
              backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.035) 0 2px, transparent 2px 5px)",
            }}
          >
            <div style={{ margin: "26px 34px 0", borderBottom: "6px double #2A2420", paddingBottom: 10, display: "flex", justifyContent: "space-between", fontFamily: serif, fontSize: 44, color: "#2A2420" }}>
              <span>★ Extra Edition ★</span>
              <span style={{ fontFamily: sans, fontWeight: 600, fontSize: 22, letterSpacing: "0.12em", alignSelf: "flex-end" }}>LATE EDITION</span>
            </div>
            <div style={{ margin: "26px 34px 0", fontFamily: sans, fontWeight: 600, fontSize: 106, lineHeight: 0.98, letterSpacing: "-0.02em", color: "#120F0D", scale: `${1.3 - 0.3 * head}`, opacity: head, transformOrigin: "50% 0%" }}>
              SCIENTISTS DRILL INTO HELL
            </div>
            <div style={{ position: "absolute", left: 34, right: 34, bottom: 34, display: "flex", gap: 24, opacity: head }}>
              {[0, 1, 2].map((c) => (
                <div key={c} style={{ flex: 1 }}>
                  {Array.from({ length: 6 }, (_, r) => (
                    <div key={r} style={{ height: 10, marginTop: 12, background: "#8B8173", width: `${70 + random(`ln${c}${r}`) * 30}%` }} />
                  ))}
                </div>
              ))}
            </div>
          </div>
          {/* scream waveform */}
          <Svg opacity={wave * (1 - calm)}>
            {Array.from({ length: 90 }, (_, i) => {
              const h = 12 + amp(i) * 210 * ramp(f, tScream - 2 + i * 0.25, tScream + 6 + i * 0.25);
              return <rect key={i} x={90 + i * 10} y={1050 - h / 2} width={6} height={h} rx={3} fill="#FF6B5E" opacity={0.9} />;
            })}
          </Svg>
          <Tag text="“RECORDED SCREAMS”" top={930} center={540} at={tScream + 6} size={34} />
          {/* FAKE stamp */}
          {f >= tFake - 2 && (
            <div
              data-qa="stamp"
              style={{
                position: "absolute", left: 200, width: 680, top: 470, textAlign: "center", border: `14px solid ${STAMP}`, borderRadius: 20,
                fontFamily: sans, fontWeight: 600, fontSize: 220, lineHeight: 1.1, letterSpacing: "0.08em", color: STAMP, rotate: "-12deg",
                scale: `${2.4 - 1.4 * stamp}`, opacity: Math.min(1, stamp * 1.8), background: "rgba(230,220,198,0.25)",
              }}
            >
              FAKE
            </div>
          )}
        </AbsoluteFill>
      </ThemeContext.Provider>

      {calm > 0 && (
        <ThemeContext.Provider value={light}>
          <AbsoluteFill style={{ opacity: calm, background: "radial-gradient(circle at 50% 35%, #F7FBFB, #E4EEF0 55%, #C6D8DC)" }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 470, textAlign: "center", fontFamily: serif, fontSize: 170, lineHeight: 1, color: "#14262B", translate: `0px ${(1 - calm) * 40}px` }}>
              Real science
            </div>
            <Svg>
              <line x1={340} y1={680} x2={340 + 400 * ramp(f, tTrue + 4, tTrue + 24)} y2={680} stroke="#0F6E7A" strokeWidth={4} />
            </Svg>
            <Tag text="HEAT · WATER · FOSSILS · GAS" top={730} center={540} at={tTrue + 10} size={38} />
          </AbsoluteFill>
        </ThemeContext.Provider>
      )}
    </>
  );
};
