/**
 * Product Showcase — A rotating/zooming hero template.
 * Now with configurable floating particle shapes.
 */
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Img } from "remotion";
import { Shape, type ShapeType } from "./Shapes";

export interface ProductShowcaseProps {
  headline: string;
  subheadline: string;
  productImageUrl: string;
  accentColor: string;
  bgColor: string;
  particleShape: ShapeType;
  particleCount: number;
}

export const ProductShowcase: React.FC<ProductShowcaseProps> = ({
  headline,
  subheadline,
  productImageUrl,
  accentColor = "#0078d4",
  bgColor = "#0a0a0a",
  particleShape = "circle",
  particleCount = 8,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const gradAngle = interpolate(frame, [0, durationInFrames], [0, 360]);
  const imgScale = spring({ frame, fps, config: { damping: 12, stiffness: 80 } });
  const floatY = Math.sin(frame / 20) * 8;
  const headlineX = interpolate(frame, [10, 35], [-600, 0], { extrapolateRight: "clamp" });
  const headlineOpacity = interpolate(frame, [10, 30], [0, 1], { extrapolateRight: "clamp" });
  const subOpacity = interpolate(frame, [30, 50], [0, 1], { extrapolateRight: "clamp" });
  const subY = interpolate(frame, [30, 50], [20, 0], { extrapolateRight: "clamp" });
  const barWidth = interpolate(frame, [25, 55], [0, 200], { extrapolateRight: "clamp" });

  const particles = Array.from({ length: particleCount }, (_, i) => ({
    x: 10 + (i * 137.5) % 80,
    y: ((i * 97.3 + frame * (0.2 + i * 0.08)) % 110) - 5,
    size: 8 + (i % 3) * 6,
    opacity: 0.08 + (i % 4) * 0.04,
    rotation: frame * (0.3 + i * 0.2),
  }));

  const outroOpacity = interpolate(
    frame, [durationInFrames - 20, durationInFrames], [1, 0],
    { extrapolateLeft: "clamp" }
  );

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(${gradAngle}deg, ${bgColor}, #1a1a2e, ${bgColor})`,
        display: "flex", alignItems: "center", justifyContent: "center",
        opacity: outroOpacity,
      }}
    >
      {/* Floating shapes */}
      {particles.map((p, i) => (
        <div key={i} style={{ position: "absolute", left: `${p.x}%`, top: `${p.y}%` }}>
          <Shape type={particleShape} size={p.size} color={accentColor} opacity={p.opacity} rotation={p.rotation} />
        </div>
      ))}

      {/* Radial glow */}
      <div style={{
        position: "absolute", width: 500, height: 500, borderRadius: "50%",
        background: `radial-gradient(circle, ${accentColor}33 0%, transparent 70%)`, filter: "blur(60px)",
      }} />

      {/* Product image */}
      <div style={{ transform: `scale(${imgScale}) translateY(${floatY}px)`, marginBottom: 40 }}>
        {productImageUrl ? (
          <Img src={productImageUrl} style={{
            maxWidth: 400, maxHeight: 400, objectFit: "contain",
            filter: "drop-shadow(0 20px 40px rgba(0,0,0,0.5))",
          }} />
        ) : (
          <div style={{
            width: 300, height: 300, borderRadius: 24,
            background: `linear-gradient(135deg, ${accentColor}, ${accentColor}88)`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 48, color: "#fff", fontWeight: 800,
            boxShadow: `0 20px 60px ${accentColor}44`, textAlign: "center", lineHeight: 1.2,
          }}>
            YOUR<br />PRODUCT
          </div>
        )}
      </div>

      {/* Text overlay */}
      <div style={{ position: "absolute", bottom: 120, left: 80, right: 80 }}>
        <div style={{
          transform: `translateX(${headlineX}px)`, opacity: headlineOpacity,
          fontSize: 56, fontWeight: 800, color: "#fff",
          letterSpacing: "-1px", lineHeight: 1.1, textShadow: "0 4px 20px rgba(0,0,0,0.5)",
        }}>
          {headline}
        </div>
        <div style={{
          width: barWidth, height: 4, background: accentColor, borderRadius: 2,
          marginTop: 16, marginBottom: 16, boxShadow: `0 0 20px ${accentColor}88`,
        }} />
        <div style={{
          opacity: subOpacity, transform: `translateY(${subY}px)`,
          fontSize: 24, color: "#aaa", fontWeight: 400, maxWidth: 600,
        }}>
          {subheadline}
        </div>
      </div>
    </AbsoluteFill>
  );
};
