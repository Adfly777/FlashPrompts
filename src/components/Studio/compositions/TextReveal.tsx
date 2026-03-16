/**
 * Text Reveal — Cinematic text animation with word-by-word reveal.
 * Great for taglines, announcements, social media intros.
 */
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate } from "remotion";

export interface TextRevealProps {
  lines: string[];
  accentColor: string;
  bgColor: string;
  fontFamily?: string;
}

export const TextReveal: React.FC<TextRevealProps> = ({
  lines,
  accentColor = "#0078d4",
  bgColor = "#0a0a0a",
  fontFamily = "system-ui, sans-serif",
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // Background pulse
  const pulse = Math.sin(frame / 30) * 0.15 + 0.85;

  // Outro
  const outroOpacity = interpolate(
    frame,
    [durationInFrames - 20, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp" }
  );

  // Flatten all words with their line index
  const allWords: { word: string; lineIdx: number; wordIdx: number }[] = [];
  lines.forEach((line, lineIdx) => {
    line.split(" ").forEach((word, wordIdx) => {
      allWords.push({ word, lineIdx, wordIdx });
    });
  });

  const framesPerWord = Math.floor((durationInFrames - 40) / Math.max(allWords.length, 1));

  return (
    <AbsoluteFill
      style={{
        background: bgColor,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: outroOpacity,
        fontFamily,
      }}
    >
      {/* Animated accent glow */}
      <div
        style={{
          position: "absolute",
          width: 600,
          height: 600,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${accentColor}22 0%, transparent 70%)`,
          transform: `scale(${pulse})`,
          filter: "blur(80px)",
        }}
      />

      <div style={{ textAlign: "center", padding: "0 80px" }}>
        {lines.map((line, lineIdx) => {
          const wordsInLine = line.split(" ");
          const lineStartIdx = allWords.findIndex(
            (w) => w.lineIdx === lineIdx && w.wordIdx === 0
          );

          return (
            <div
              key={lineIdx}
              style={{
                fontSize: lineIdx === 0 ? 64 : 48,
                fontWeight: lineIdx === 0 ? 800 : 600,
                color: lineIdx === 0 ? "#fff" : accentColor,
                lineHeight: 1.2,
                marginBottom: 16,
                letterSpacing: "-1px",
              }}
            >
              {wordsInLine.map((word, wIdx) => {
                const globalIdx = lineStartIdx + wIdx;
                const enterFrame = 10 + globalIdx * framesPerWord;
                const opacity = interpolate(frame, [enterFrame, enterFrame + 8], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                });
                const y = interpolate(frame, [enterFrame, enterFrame + 8], [30, 0], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                });
                const blur = interpolate(frame, [enterFrame, enterFrame + 6], [8, 0], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                });

                return (
                  <span
                    key={wIdx}
                    style={{
                      display: "inline-block",
                      opacity,
                      transform: `translateY(${y}px)`,
                      filter: `blur(${blur}px)`,
                      marginRight: 12,
                    }}
                  >
                    {word}
                  </span>
                );
              })}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
