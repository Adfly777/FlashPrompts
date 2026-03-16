/**
 * Logo Reveal — Cinematic logo animation with particle burst.
 * Now with configurable particle and burst shapes.
 */
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { Shape, type ShapeType } from "./Shapes";

export interface LogoRevealProps {
  logoText: string;
  tagline: string;
  accentColor: string;
  bgColor: string;
  particleShape: ShapeType;
  burstShape: ShapeType;
}

export const LogoReveal: React.FC<LogoRevealProps> = ({
  logoText,
  tagline,
  accentColor = "#0078d4",
  bgColor = "#0a0a0a",
  particleShape = "circle",
  burstShape = "ring",
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Logo scale entrance with overshoot
  const logoScale = spring({
    frame: frame - 10,
    fps,
    config: { damping: 8, stiffness: 60, mass: 1.2 },
  });

  // Logo rotation (slight wobble)
  const logoRotation = interpolate(
    frame,
    [10, 30, 50],
    [0, -3, 0],
    { extrapolateRight: "clamp" }
  );

  // Glow intensity
  const glowIntensity = interpolate(frame, [20, 40], [0, 1], { extrapolateRight: "clamp" });

  // Ring expansion
  const ringScale = interpolate(frame, [15, 45], [0, 1], { extrapolateRight: "clamp" });
  const ringOpacity = interpolate(frame, [15, 45], [0.8, 0], { extrapolateRight: "clamp" });

  // Tagline
  const tagOpacity = interpolate(frame, [40, 55], [0, 1], { extrapolateRight: "clamp" });
  const tagLetterSpacing = interpolate(frame, [40, 60], [20, 4], { extrapolateRight: "clamp" });

  // Particle burst
  const particles = Array.from({ length: 20 }, (_, i) => {
    const angle = (i / 20) * Math.PI * 2;
    const burstFrame = 15;
    const dist = interpolate(frame, [burstFrame, burstFrame + 30], [0, 200 + (i % 3) * 80], {
      extrapolateRight: "clamp",
    });
    const pOpacity = interpolate(frame, [burstFrame, burstFrame + 40], [0.8, 0], {
      extrapolateRight: "clamp",
    });
    return {
      x: Math.cos(angle) * dist,
      y: Math.sin(angle) * dist,
      opacity: pOpacity,
      size: 6 + (i % 4) * 3,
      rotation: frame * (1 + i * 0.5),
    };
  });

  // Outro
  const outroOpacity = interpolate(
    frame,
    [durationInFrames - 20, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp" }
  );

  return (
    <AbsoluteFill
      style={{
        background: bgColor,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        opacity: outroOpacity,
      }}
    >
      {/* Particle burst with configurable shapes */}
      {particles.map((p, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            transform: `translate(${p.x}px, ${p.y}px)`,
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

      {/* Expanding burst shape */}
      <div
        style={{
          position: "absolute",
          transform: `scale(${ringScale * 2})`,
          opacity: ringOpacity,
        }}
      >
        <Shape
          type={burstShape}
          size={300}
          color={accentColor}
        />
      </div>

      {/* Glow backdrop */}
      <div
        style={{
          position: "absolute",
          width: 400,
          height: 400,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${accentColor}${Math.round(glowIntensity * 40).toString(16).padStart(2, "0")} 0%, transparent 70%)`,
          filter: "blur(40px)",
        }}
      />

      {/* Logo text */}
      <div
        style={{
          transform: `scale(${logoScale}) rotate(${logoRotation}deg)`,
          fontSize: 96,
          fontWeight: 900,
          color: "#fff",
          letterSpacing: "-3px",
          textShadow: `0 0 ${40 * glowIntensity}px ${accentColor}88, 0 0 ${80 * glowIntensity}px ${accentColor}44`,
        }}
      >
        {logoText}
      </div>

      {/* Tagline */}
      <div
        style={{
          opacity: tagOpacity,
          fontSize: 20,
          fontWeight: 400,
          color: "#888",
          textTransform: "uppercase",
          letterSpacing: tagLetterSpacing,
          marginTop: 20,
        }}
      >
        {tagline}
      </div>
    </AbsoluteFill>
  );
};
