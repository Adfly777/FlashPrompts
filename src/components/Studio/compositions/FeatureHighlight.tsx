/**
 * Feature Highlight — Animated feature cards that slide in one by one.
 * Perfect for "3 reasons to use our product" style videos.
 */
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";

export interface FeatureItem {
  icon: string;     // emoji or text
  title: string;
  description: string;
}

export interface FeatureHighlightProps {
  headline: string;
  features: FeatureItem[];
  accentColor: string;
  bgColor: string;
}

const CARD_COLORS = ["#ff6b6b", "#ffa533", "#6bd1ff", "#a36bff", "#6bff6b"];

export const FeatureHighlight: React.FC<FeatureHighlightProps> = ({
  headline,
  features,
  accentColor = "#0078d4",
  bgColor = "#0a0a0a",
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Headline entrance
  const headlineScale = spring({ frame, fps, config: { damping: 14, stiffness: 100 } });
  const headlineOpacity = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" });

  // Each feature card enters staggered
  const cardsPerFeature = Math.floor((durationInFrames - 60) / Math.max(features.length, 1));

  // Outro
  const outroOpacity = interpolate(
    frame,
    [durationInFrames - 15, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp" }
  );

  return (
    <AbsoluteFill
      style={{
        background: bgColor,
        padding: 60,
        opacity: outroOpacity,
      }}
    >
      {/* Grid pattern background */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `linear-gradient(${accentColor}08 1px, transparent 1px), linear-gradient(90deg, ${accentColor}08 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
        }}
      />

      {/* Headline */}
      <div
        style={{
          transform: `scale(${headlineScale})`,
          opacity: headlineOpacity,
          fontSize: 48,
          fontWeight: 800,
          color: "#fff",
          textAlign: "center",
          marginBottom: 60,
          letterSpacing: "-0.5px",
        }}
      >
        {headline}
      </div>

      {/* Feature cards */}
      <div
        style={{
          display: "flex",
          gap: 30,
          justifyContent: "center",
          flexWrap: "wrap",
        }}
      >
        {features.map((feat, i) => {
          const enterFrame = 25 + i * cardsPerFeature;
          const cardSpring = spring({
            frame: frame - enterFrame,
            fps,
            config: { damping: 12, stiffness: 80 },
          });
          const cardOpacity = interpolate(frame, [enterFrame, enterFrame + 15], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const cardColor = CARD_COLORS[i % CARD_COLORS.length];

          return (
            <div
              key={i}
              style={{
                width: 280,
                padding: 30,
                borderRadius: 16,
                background: `${cardColor}12`,
                border: `1px solid ${cardColor}33`,
                transform: `scale(${cardSpring}) translateY(${(1 - cardSpring) * 40}px)`,
                opacity: cardOpacity,
                boxShadow: `0 0 30px ${cardColor}15`,
              }}
            >
              <div style={{ fontSize: 40, marginBottom: 12 }}>{feat.icon}</div>
              <div
                style={{
                  fontSize: 22,
                  fontWeight: 700,
                  color: cardColor,
                  marginBottom: 8,
                }}
              >
                {feat.title}
              </div>
              <div style={{ fontSize: 15, color: "#999", lineHeight: 1.5 }}>
                {feat.description}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
