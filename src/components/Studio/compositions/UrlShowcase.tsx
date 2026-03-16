/**
 * URL Showcase — Auto-generated video from a URL's metadata.
 * Scene flow: Logo/Brand → Headline → Features → CTA
 */
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Sequence, Img } from "remotion";
import { Shape, type ShapeType } from "./Shapes";

export interface UrlShowcaseProps {
  title: string;
  description: string;
  ogImage: string;
  favicon: string;
  siteName: string;
  domain: string;
  themeColor: string;
  headings: string[];
  features: string[];
  ctaText: string;
  particleShape: ShapeType;
  decorShape: ShapeType;
  particleCount: number;
}

const FPS = 30;

// ─── Scene 1: Brand Intro ───

function BrandIntro({
  siteName,
  favicon,
  themeColor,
  particleShape,
  particleCount,
}: {
  siteName: string;
  favicon: string;
  themeColor: string;
  particleShape: ShapeType;
  particleCount: number;
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoScale = spring({ frame: frame - 10, fps, config: { damping: 8, stiffness: 60, mass: 1.2 } });
  const textOpacity = interpolate(frame, [25, 40], [0, 1], { extrapolateRight: "clamp" });
  const textY = interpolate(frame, [25, 40], [20, 0], { extrapolateRight: "clamp" });

  // Particles
  const particles = Array.from({ length: particleCount }, (_, i) => {
    const angle = (i / particleCount) * Math.PI * 2;
    const dist = interpolate(frame, [10, 40], [0, 150 + (i % 3) * 50], { extrapolateRight: "clamp" });
    const opacity = interpolate(frame, [10, 50], [0.7, 0], { extrapolateRight: "clamp" });
    return { x: Math.cos(angle) * dist, y: Math.sin(angle) * dist, opacity, size: 5 + (i % 3) * 3, rotation: frame * (1 + i * 0.4) };
  });

  return (
    <AbsoluteFill style={{ background: "#0a0a0a", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
      {/* Glow */}
      <div style={{
        position: "absolute", width: 400, height: 400, borderRadius: "50%",
        background: `radial-gradient(circle, ${themeColor}33 0%, transparent 70%)`, filter: "blur(60px)",
      }} />

      {/* Particles */}
      {particles.map((p, i) => (
        <div key={i} style={{ position: "absolute", transform: `translate(${p.x}px, ${p.y}px)` }}>
          <Shape type={particleShape} size={p.size} color={themeColor} opacity={p.opacity} rotation={p.rotation} glow />
        </div>
      ))}

      {/* Favicon / Logo */}
      <div style={{ transform: `scale(${logoScale})`, marginBottom: 20 }}>
        {favicon ? (
          <Img src={favicon} style={{ width: 80, height: 80, borderRadius: 16 }} />
        ) : (
          <div style={{
            width: 80, height: 80, borderRadius: 16, background: themeColor,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 36, fontWeight: 900, color: "#fff",
          }}>
            {siteName.charAt(0).toUpperCase()}
          </div>
        )}
      </div>

      {/* Site name */}
      <div style={{
        opacity: textOpacity, transform: `translateY(${textY}px)`,
        fontSize: 48, fontWeight: 800, color: "#fff", letterSpacing: "-1px",
      }}>
        {siteName}
      </div>
    </AbsoluteFill>
  );
}

// ─── Scene 2: Hero / OG Image + Headline ───

function HeroScene({
  title,
  description,
  ogImage,
  themeColor,
  decorShape,
}: {
  title: string;
  description: string;
  ogImage: string;
  themeColor: string;
  decorShape: ShapeType;
}) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const titleSpring = spring({ frame, fps, config: { damping: 14 } });
  const descOpacity = interpolate(frame, [20, 35], [0, 1], { extrapolateRight: "clamp" });
  const descY = interpolate(frame, [20, 35], [20, 0], { extrapolateRight: "clamp" });
  const imgScale = spring({ frame: frame - 10, fps, config: { damping: 12, stiffness: 80 } });

  return (
    <AbsoluteFill style={{ background: "#0a0a0a", display: "flex", alignItems: "center", justifyContent: "center", padding: 60 }}>
      {/* Decorative background shape */}
      <div style={{ position: "absolute", opacity: 0.05, transform: `rotate(${frame * 0.3}deg)` }}>
        <Shape type={decorShape} size={800} color={themeColor} />
      </div>

      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30, maxWidth: 900 }}>
        {/* OG Image */}
        {ogImage && (
          <div style={{ transform: `scale(${imgScale})`, borderRadius: 12, overflow: "hidden", boxShadow: `0 20px 60px ${themeColor}33` }}>
            <Img src={ogImage} style={{ width: 600, height: 315, objectFit: "cover" }} />
          </div>
        )}

        {/* Title */}
        <div style={{
          transform: `scale(${titleSpring})`, fontSize: ogImage ? 36 : 52, fontWeight: 800,
          color: "#fff", textAlign: "center", lineHeight: 1.1, letterSpacing: "-0.5px",
        }}>
          {title}
        </div>

        {/* Description */}
        {description && (
          <div style={{
            opacity: descOpacity, transform: `translateY(${descY}px)`,
            fontSize: 18, color: "#999", textAlign: "center", maxWidth: 700, lineHeight: 1.5,
          }}>
            {description}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
}

// ─── Scene 3: Features ───

const FEATURE_COLORS = ["#ff6b6b", "#ffa533", "#ffd93d", "#6bff6b", "#6bd1ff", "#a36bff"];

function FeaturesScene({
  features,
  themeColor,
  particleShape,
}: {
  features: string[];
  themeColor: string;
  particleShape: ShapeType;
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (features.length === 0) {
    return (
      <AbsoluteFill style={{ background: "#0a0a0a", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontSize: 40, fontWeight: 700, color: themeColor }}>✨</div>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ background: "#0a0a0a", padding: 60 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 20, justifyContent: "center", alignItems: "center", height: "100%" }}>
        {features.slice(0, 6).map((feat, i) => {
          const enterFrame = 5 + i * 12;
          const s = spring({ frame: frame - enterFrame, fps, config: { damping: 12, stiffness: 80 } });
          const opacity = interpolate(frame, [enterFrame, enterFrame + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const color = FEATURE_COLORS[i % FEATURE_COLORS.length];

          return (
            <div key={i} style={{
              width: 350, padding: 20, borderRadius: 12,
              background: `${color}10`, border: `1px solid ${color}33`,
              transform: `scale(${s}) translateY(${(1 - s) * 20}px)`, opacity,
              display: "flex", alignItems: "center", gap: 12,
            }}>
              <Shape type={particleShape} size={24} color={color} />
              <div style={{ fontSize: 16, color: "#ddd", fontWeight: 500, flex: 1 }}>
                {feat}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
}

// ─── Scene 4: CTA ───

function CTAScene({
  ctaText,
  domain,
  themeColor,
}: {
  ctaText: string;
  domain: string;
  themeColor: string;
}) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const scale = spring({ frame: frame - 10, fps, config: { damping: 10, stiffness: 60 } });
  const btnOpacity = interpolate(frame, [30, 45], [0, 1], { extrapolateRight: "clamp" });
  const outroOpacity = interpolate(frame, [durationInFrames - 15, durationInFrames], [1, 0], { extrapolateLeft: "clamp" });

  return (
    <AbsoluteFill style={{
      background: "#0a0a0a", display: "flex", alignItems: "center", justifyContent: "center",
      flexDirection: "column", opacity: outroOpacity,
    }}>
      <div style={{
        position: "absolute", width: 500, height: 500, borderRadius: "50%",
        background: `radial-gradient(circle, ${themeColor}22 0%, transparent 70%)`, filter: "blur(60px)",
      }} />

      <div style={{
        transform: `scale(${scale})`, fontSize: 48, fontWeight: 800, color: "#fff",
        textAlign: "center", lineHeight: 1.1, letterSpacing: "-1px", maxWidth: 700,
      }}>
        {ctaText}
      </div>

      <div style={{
        opacity: btnOpacity, marginTop: 30, padding: "12px 36px",
        background: themeColor, borderRadius: 10, fontSize: 18, fontWeight: 700, color: "#fff",
        boxShadow: `0 0 30px ${themeColor}44`,
      }}>
        Visit {domain}
      </div>
    </AbsoluteFill>
  );
}

// ─── Main Composition ───

export const UrlShowcase: React.FC<UrlShowcaseProps> = (props) => {
  const { durationInFrames } = useVideoConfig();

  // Auto-divide duration into scenes
  const hasFeatures = props.features.length > 0;
  const sceneCount = hasFeatures ? 4 : 3;
  const sceneFrames = Math.floor(durationInFrames / sceneCount);

  return (
    <AbsoluteFill>
      <Sequence from={0} durationInFrames={sceneFrames}>
        <BrandIntro
          siteName={props.siteName}
          favicon={props.favicon}
          themeColor={props.themeColor}
          particleShape={props.particleShape}
          particleCount={props.particleCount}
        />
      </Sequence>

      <Sequence from={sceneFrames} durationInFrames={sceneFrames}>
        <HeroScene
          title={props.title}
          description={props.description}
          ogImage={props.ogImage}
          themeColor={props.themeColor}
          decorShape={props.decorShape}
        />
      </Sequence>

      {hasFeatures && (
        <Sequence from={sceneFrames * 2} durationInFrames={sceneFrames}>
          <FeaturesScene
            features={props.features}
            themeColor={props.themeColor}
            particleShape={props.particleShape}
          />
        </Sequence>
      )}

      <Sequence from={sceneFrames * (sceneCount - 1)} durationInFrames={sceneFrames}>
        <CTAScene
          ctaText={props.ctaText}
          domain={props.domain}
          themeColor={props.themeColor}
        />
      </Sequence>
    </AbsoluteFill>
  );
};
