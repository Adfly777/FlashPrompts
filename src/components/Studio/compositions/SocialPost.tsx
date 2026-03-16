/**
 * Social Post — 9:16 vertical template for Instagram Reels / TikTok / Shorts.
 * Bold text, gradient backgrounds, animated elements.
 * Now with configurable particle shapes + decorative shape.
 */
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { Shape, type ShapeType } from "./Shapes";

export interface SocialPostProps {
  topText: string;
  mainText: string;
  bottomText: string;
  accentColor: string;
  bgGradient: [string, string];
  particleShape: ShapeType;
  decorShape: ShapeType;
  particleCount: number;
}

export const SocialPost: React.FC<SocialPostProps> = ({
  topText,
  mainText,
  bottomText,
  accentColor = "#ff6b6b",
  bgGradient = ["#1a0533", "#0a1628"],
  particleShape = "circle",
  decorShape = "ring",
  particleCount = 12,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Background gradient shift
  const gradAngle = interpolate(frame, [0, durationInFrames], [135, 225]);

  // Floating particles
  const particles = Array.from({ length: particleCount }, (_, i) => ({
    x: (i * 137.5) % 100,
    y: ((i * 73.3 + frame * (0.3 + i * 0.1)) % 120) - 10,
    size: 6 + (i % 4) * 4,
    opacity: 0.15 + (i % 3) * 0.1,
    rotation: frame * (0.5 + i * 0.3),
  }));

  // Top text slide down
  const topSpring = spring({ frame: frame - 5, fps, config: { damping: 14 } });

  // Main text scale bounce
  const mainSpring = spring({ frame: frame - 15, fps, config: { damping: 10, stiffness: 60 } });

  // Bottom text fade
  const bottomOpacity = interpolate(frame, [35, 50], [0, 1], { extrapolateRight: "clamp" });
  const bottomY = interpolate(frame, [35, 50], [30, 0], { extrapolateRight: "clamp" });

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
        background: `linear-gradient(${gradAngle}deg, ${bgGradient[0]}, ${bgGradient[1]})`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: 40,
        opacity: outroOpacity,
      }}
    >
      {/* Floating particle shapes */}
      {particles.map((p, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: `${p.x}%`,
            top: `${p.y}%`,
          }}
        >
          <Shape
            type={particleShape}
            size={p.size}
            color={accentColor}
            opacity={p.opacity}
            rotation={p.rotation}
            glow
          />
        </div>
      ))}

      {/* Decorative center shape */}
      <div
        style={{
          position: "absolute",
          transform: `rotate(${frame * 0.5}deg)`,
          opacity: 0.08,
        }}
      >
        <Shape
          type={decorShape}
          size={500}
          color={accentColor}
          glow
        />
      </div>

      {/* Top text */}
      <div
        style={{
          transform: `translateY(${(1 - topSpring) * -50}px)`,
          opacity: topSpring,
          fontSize: 22,
          fontWeight: 600,
          color: accentColor,
          textTransform: "uppercase",
          letterSpacing: 6,
          marginBottom: 30,
        }}
      >
        {topText}
      </div>

      {/* Main text */}
      <div
        style={{
          transform: `scale(${mainSpring})`,
          fontSize: 72,
          fontWeight: 900,
          color: "#fff",
          textAlign: "center",
          lineHeight: 1.0,
          letterSpacing: "-2px",
          textShadow: `0 0 60px ${accentColor}44`,
          maxWidth: "90%",
        }}
      >
        {mainText}
      </div>

      {/* Accent line */}
      <div
        style={{
          width: interpolate(frame, [25, 45], [0, 120], { extrapolateRight: "clamp" }),
          height: 4,
          background: accentColor,
          borderRadius: 2,
          marginTop: 30,
          marginBottom: 30,
          boxShadow: `0 0 20px ${accentColor}66`,
        }}
      />

      {/* Bottom text */}
      <div
        style={{
          opacity: bottomOpacity,
          transform: `translateY(${bottomY}px)`,
          fontSize: 20,
          color: "#aaa",
          textAlign: "center",
          maxWidth: "80%",
          lineHeight: 1.5,
        }}
      >
        {bottomText}
      </div>
    </AbsoluteFill>
  );
};
