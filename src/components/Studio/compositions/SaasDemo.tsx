/**
 * SaaS Product Demo — Full cinematic product video.
 * Structure: Hook → Problem → Solution → Features (multi) → Stats → CTA
 * Designed for 10-30s high-impact product demos.
 */
import {
  AbsoluteFill, useCurrentFrame, useVideoConfig,
  interpolate, spring, Sequence, Img,
} from "remotion";
import { Shape, type ShapeType } from "./Shapes";

// ─── Types ───

export interface DemoFeature {
  icon: string;
  title: string;
  description: string;
  color: string;
}

export interface DemoStat {
  value: string;
  label: string;
  color: string;
}

export interface SaasDemoProps {
  // Branding
  productName: string;
  logoUrl: string;
  tagline: string;
  accentColor: string;
  secondaryColor: string;

  // Hook
  hookLine: string;
  hookSubline: string;

  // Problem
  problemLine: string;
  problemDetails: string;

  // Features (up to 6)
  features: DemoFeature[];

  // Stats
  stats: DemoStat[];

  // CTA
  ctaHeadline: string;
  ctaSubline: string;
  ctaButton: string;
  ctaUrl: string;

  // Visual config
  particleShape: ShapeType;
  decorShape: ShapeType;
  particleCount: number;
  bgStyle: "dark" | "gradient" | "mesh";
}

const FPS = 30;

const RAINBOW = ["#ff6b6b", "#ffa533", "#ffd93d", "#6bff6b", "#6bd1ff", "#a36bff", "#ff6bda"];

// ─── Background Variants ───

function SceneBg({ style, accent, frame }: { style: string; accent: string; frame: number }) {
  if (style === "gradient") {
    const angle = interpolate(frame, [0, 300], [135, 315]);
    return (
      <div style={{
        position: "absolute", inset: 0,
        background: `linear-gradient(${angle}deg, #0a0a0a, #0a1628, #0a0a0a)`,
      }} />
    );
  }
  if (style === "mesh") {
    return (
      <div style={{ position: "absolute", inset: 0, background: "#0a0a0a" }}>
        <div style={{
          position: "absolute", inset: 0,
          backgroundImage: `linear-gradient(${accent}06 1px, transparent 1px), linear-gradient(90deg, ${accent}06 1px, transparent 1px)`,
          backgroundSize: "40px 40px",
        }} />
        <div style={{
          position: "absolute", width: "60%", height: "60%", left: "20%", top: "20%",
          borderRadius: "50%",
          background: `radial-gradient(circle, ${accent}15 0%, transparent 70%)`,
          filter: "blur(80px)",
        }} />
      </div>
    );
  }
  return <div style={{ position: "absolute", inset: 0, background: "#0a0a0a" }} />;
}

// ─── Floating Particles ───

function FloatingParticles({ shape, count, color, frame }: {
  shape: ShapeType; count: number; color: string; frame: number;
}) {
  const particles = Array.from({ length: count }, (_, i) => ({
    x: (i * 137.5 + 10) % 95,
    y: ((i * 73.3 + frame * (0.15 + i * 0.05)) % 115) - 5,
    size: 4 + (i % 4) * 3,
    opacity: 0.04 + (i % 5) * 0.02,
    rotation: frame * (0.2 + i * 0.15),
  }));

  return (
    <>
      {particles.map((p, i) => (
        <div key={i} style={{ position: "absolute", left: `${p.x}%`, top: `${p.y}%` }}>
          <Shape type={shape} size={p.size} color={color} opacity={p.opacity} rotation={p.rotation} />
        </div>
      ))}
    </>
  );
}

// ─── Scene 1: Hook ───

function HookScene({ hookLine, hookSubline, accent, secondary, particleShape, particleCount, bgStyle }: {
  hookLine: string; hookSubline: string; accent: string; secondary: string;
  particleShape: ShapeType; particleCount: number; bgStyle: string;
}) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Dramatic entrance — text scales from tiny with blur
  const lineScale = spring({ frame: frame - 5, fps, config: { damping: 8, stiffness: 50, mass: 1.5 } });
  const lineBlur = interpolate(frame, [5, 25], [20, 0], { extrapolateRight: "clamp" });
  const subOpacity = interpolate(frame, [30, 45], [0, 1], { extrapolateRight: "clamp" });
  const subY = interpolate(frame, [30, 45], [30, 0], { extrapolateRight: "clamp" });

  // Accent line expands
  const lineWidth = interpolate(frame, [20, 50], [0, 300], { extrapolateRight: "clamp" });

  // Exit
  const exitOpacity = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], { extrapolateLeft: "clamp" });

  return (
    <AbsoluteFill style={{ opacity: exitOpacity }}>
      <SceneBg style={bgStyle} accent={accent} frame={frame} />
      <FloatingParticles shape={particleShape} count={particleCount} color={accent} frame={frame} />

      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        {/* Impact line */}
        <div style={{
          transform: `scale(${lineScale})`,
          filter: `blur(${lineBlur}px)`,
          fontSize: 72,
          fontWeight: 900,
          color: "#fff",
          textAlign: "center",
          lineHeight: 1.05,
          letterSpacing: "-2px",
          maxWidth: "80%",
          textShadow: `0 0 60px ${accent}44`,
        }}>
          {hookLine}
        </div>

        {/* Accent bar */}
        <div style={{
          width: lineWidth, height: 4, borderRadius: 2, marginTop: 24, marginBottom: 24,
          background: `linear-gradient(90deg, ${accent}, ${secondary})`,
          boxShadow: `0 0 20px ${accent}66`,
        }} />

        {/* Subline */}
        <div style={{
          opacity: subOpacity, transform: `translateY(${subY}px)`,
          fontSize: 24, color: "#999", textAlign: "center", maxWidth: 600,
        }}>
          {hookSubline}
        </div>
      </div>
    </AbsoluteFill>
  );
}

// ─── Scene 2: Problem ───

function ProblemScene({ problemLine, problemDetails, accent, particleShape, particleCount, bgStyle }: {
  problemLine: string; problemDetails: string; accent: string;
  particleShape: ShapeType; particleCount: number; bgStyle: string;
}) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const titleSpring = spring({ frame: frame - 5, fps, config: { damping: 12, stiffness: 80 } });
  const detailOpacity = interpolate(frame, [25, 40], [0, 1], { extrapolateRight: "clamp" });
  const exitOpacity = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], { extrapolateLeft: "clamp" });

  // Red-ish problem vibe
  const problemColor = "#e64545";

  return (
    <AbsoluteFill style={{ opacity: exitOpacity }}>
      <SceneBg style={bgStyle} accent={problemColor} frame={frame} />
      <FloatingParticles shape={particleShape} count={Math.floor(particleCount / 2)} color={problemColor} frame={frame} />

      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 80 }}>
        {/* Problem icon */}
        <div style={{
          fontSize: 48, marginBottom: 20,
          transform: `scale(${titleSpring})`,
          filter: `drop-shadow(0 0 20px ${problemColor}44)`,
        }}>
          😤
        </div>

        <div style={{
          transform: `scale(${titleSpring})`,
          fontSize: 48, fontWeight: 800, color: "#fff", textAlign: "center",
          lineHeight: 1.1, letterSpacing: "-1px",
        }}>
          {problemLine}
        </div>

        <div style={{
          opacity: detailOpacity, marginTop: 20,
          fontSize: 20, color: "#888", textAlign: "center", maxWidth: 600, lineHeight: 1.5,
        }}>
          {problemDetails}
        </div>
      </div>
    </AbsoluteFill>
  );
}

// ─── Scene 3: Solution Reveal ───

function SolutionScene({ productName, logoUrl, tagline, accent, decorShape, particleShape, particleCount, bgStyle }: {
  productName: string; logoUrl: string; tagline: string; accent: string;
  decorShape: ShapeType; particleShape: ShapeType; particleCount: number; bgStyle: string;
}) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const logoScale = spring({ frame: frame - 10, fps, config: { damping: 8, stiffness: 50, mass: 1.3 } });
  const nameOpacity = interpolate(frame, [20, 35], [0, 1], { extrapolateRight: "clamp" });
  const nameY = interpolate(frame, [20, 35], [20, 0], { extrapolateRight: "clamp" });
  const tagOpacity = interpolate(frame, [35, 50], [0, 1], { extrapolateRight: "clamp" });
  const tagSpacing = interpolate(frame, [35, 55], [12, 3], { extrapolateRight: "clamp" });
  const exitOpacity = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], { extrapolateLeft: "clamp" });

  // Burst particles
  const burstParticles = Array.from({ length: 20 }, (_, i) => {
    const angle = (i / 20) * Math.PI * 2;
    const dist = interpolate(frame, [10, 40], [0, 180 + (i % 3) * 60], { extrapolateRight: "clamp" });
    const opacity = interpolate(frame, [10, 50], [0.8, 0], { extrapolateRight: "clamp" });
    return { x: Math.cos(angle) * dist, y: Math.sin(angle) * dist, opacity, size: 5 + (i % 3) * 3, rotation: frame * (1 + i * 0.3) };
  });

  return (
    <AbsoluteFill style={{ opacity: exitOpacity }}>
      <SceneBg style={bgStyle} accent={accent} frame={frame} />
      <FloatingParticles shape={particleShape} count={particleCount} color={accent} frame={frame} />

      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        {/* Glow */}
        <div style={{
          position: "absolute", width: 500, height: 500, borderRadius: "50%",
          background: `radial-gradient(circle, ${accent}25 0%, transparent 70%)`,
          filter: "blur(60px)", transform: `scale(${logoScale})`,
        }} />

        {/* Burst particles */}
        {burstParticles.map((p, i) => (
          <div key={i} style={{ position: "absolute", transform: `translate(${p.x}px, ${p.y}px)` }}>
            <Shape type={particleShape} size={p.size} color={accent} opacity={p.opacity} rotation={p.rotation} glow />
          </div>
        ))}

        {/* Decorative shape behind logo */}
        <div style={{ position: "absolute", opacity: 0.06, transform: `rotate(${frame * 0.3}deg)` }}>
          <Shape type={decorShape} size={400} color={accent} />
        </div>

        {/* Logo */}
        <div style={{ transform: `scale(${logoScale})`, marginBottom: 16 }}>
          {logoUrl ? (
            <Img src={logoUrl} style={{ width: 100, height: 100, borderRadius: 20, objectFit: "contain" }} />
          ) : (
            <div style={{
              width: 100, height: 100, borderRadius: 20,
              background: `linear-gradient(135deg, ${accent}, ${accent}88)`,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 40, fontWeight: 900, color: "#fff",
              boxShadow: `0 20px 60px ${accent}44`,
            }}>
              {productName.charAt(0)}
            </div>
          )}
        </div>

        {/* Product name */}
        <div style={{
          opacity: nameOpacity, transform: `translateY(${nameY}px)`,
          fontSize: 56, fontWeight: 900, color: "#fff", letterSpacing: "-2px",
          textShadow: `0 0 40px ${accent}44`,
        }}>
          {productName}
        </div>

        {/* Tagline */}
        <div style={{
          opacity: tagOpacity, fontSize: 18, fontWeight: 400, color: "#888",
          textTransform: "uppercase", letterSpacing: tagSpacing, marginTop: 12,
        }}>
          {tagline}
        </div>
      </div>
    </AbsoluteFill>
  );
}

// ─── Scene 4: Feature Showcase (repeats for each feature) ───

function FeatureScene({ feature, index, accent, decorShape, bgStyle }: {
  feature: DemoFeature; index: number; accent: string; decorShape: ShapeType; bgStyle: string;
}) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const color = feature.color || RAINBOW[index % RAINBOW.length];
  const iconSpring = spring({ frame: frame - 5, fps, config: { damping: 10, stiffness: 60, mass: 1.2 } });
  const titleOpacity = interpolate(frame, [15, 28], [0, 1], { extrapolateRight: "clamp" });
  const titleX = interpolate(frame, [15, 28], [-100, 0], { extrapolateRight: "clamp" });
  const descOpacity = interpolate(frame, [25, 40], [0, 1], { extrapolateRight: "clamp" });
  const descY = interpolate(frame, [25, 40], [20, 0], { extrapolateRight: "clamp" });
  const exitOpacity = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], { extrapolateLeft: "clamp" });

  // Feature number
  const num = String(index + 1).padStart(2, "0");

  return (
    <AbsoluteFill style={{ opacity: exitOpacity }}>
      <SceneBg style={bgStyle} accent={color} frame={frame} />

      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 60, padding: 80 }}>
        {/* Left: Big icon + number */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
          {/* Decorative shape behind icon */}
          <div style={{ position: "relative" }}>
            <div style={{ position: "absolute", top: -30, left: -30, opacity: 0.1, transform: `rotate(${frame * 0.5}deg)` }}>
              <Shape type={decorShape} size={160} color={color} />
            </div>
            <div style={{
              transform: `scale(${iconSpring})`,
              fontSize: 80,
              filter: `drop-shadow(0 0 30px ${color}44)`,
              position: "relative",
            }}>
              {feature.icon}
            </div>
          </div>
          <div style={{
            fontSize: 14, fontWeight: 800, color: `${color}66`,
            letterSpacing: 2, fontFamily: "monospace",
          }}>
            FEATURE {num}
          </div>
        </div>

        {/* Right: Title + Description */}
        <div style={{ flex: 1, maxWidth: 500 }}>
          <div style={{
            opacity: titleOpacity, transform: `translateX(${titleX}px)`,
            fontSize: 42, fontWeight: 800, color: "#fff", lineHeight: 1.1,
            letterSpacing: "-1px", marginBottom: 16,
          }}>
            {feature.title}
          </div>

          {/* Accent bar */}
          <div style={{
            width: interpolate(frame, [20, 40], [0, 120], { extrapolateRight: "clamp" }),
            height: 3, background: color, borderRadius: 2, marginBottom: 16,
            boxShadow: `0 0 15px ${color}66`,
          }} />

          <div style={{
            opacity: descOpacity, transform: `translateY(${descY}px)`,
            fontSize: 20, color: "#aaa", lineHeight: 1.6,
          }}>
            {feature.description}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
}

// ─── Scene 5: Stats ───

function StatsScene({ stats, accent, particleShape, bgStyle }: {
  stats: DemoStat[]; accent: string; particleShape: ShapeType; bgStyle: string;
}) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const exitOpacity = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], { extrapolateLeft: "clamp" });

  return (
    <AbsoluteFill style={{ opacity: exitOpacity }}>
      <SceneBg style={bgStyle} accent={accent} frame={frame} />

      <div style={{
        position: "absolute", inset: 0, display: "flex",
        alignItems: "center", justifyContent: "center", gap: 50, padding: 80,
      }}>
        {stats.map((stat, i) => {
          const enterFrame = 8 + i * 12;
          const s = spring({ frame: frame - enterFrame, fps, config: { damping: 10, stiffness: 60 } });
          const color = stat.color || RAINBOW[i % RAINBOW.length];

          // Animated counter effect
          const targetNum = parseInt(stat.value.replace(/[^0-9]/g, ""));
          const suffix = stat.value.replace(/[0-9]/g, "");
          const currentNum = isNaN(targetNum)
            ? stat.value
            : Math.round(interpolate(frame, [enterFrame, enterFrame + 30], [0, targetNum], { extrapolateRight: "clamp" })) + suffix;

          return (
            <div key={i} style={{
              transform: `scale(${s}) translateY(${(1 - s) * 30}px)`,
              textAlign: "center",
            }}>
              <div style={{ marginBottom: 8 }}>
                <Shape type={particleShape} size={20} color={color} />
              </div>
              <div style={{
                fontSize: 64, fontWeight: 900, color: color,
                letterSpacing: "-2px", lineHeight: 1,
                textShadow: `0 0 30px ${color}44`,
              }}>
                {currentNum}
              </div>
              <div style={{
                fontSize: 16, color: "#888", marginTop: 8,
                textTransform: "uppercase", letterSpacing: 2, fontWeight: 600,
              }}>
                {stat.label}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
}

// ─── Scene 6: CTA ───

function CTAScene({ ctaHeadline, ctaSubline, ctaButton, ctaUrl, accent, secondary, decorShape, particleShape, particleCount, bgStyle }: {
  ctaHeadline: string; ctaSubline: string; ctaButton: string; ctaUrl: string;
  accent: string; secondary: string; decorShape: ShapeType;
  particleShape: ShapeType; particleCount: number; bgStyle: string;
}) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const headScale = spring({ frame: frame - 8, fps, config: { damping: 10, stiffness: 60 } });
  const subOpacity = interpolate(frame, [25, 40], [0, 1], { extrapolateRight: "clamp" });
  const btnOpacity = interpolate(frame, [35, 50], [0, 1], { extrapolateRight: "clamp" });
  const btnScale = spring({ frame: frame - 35, fps, config: { damping: 12, stiffness: 80 } });
  const urlOpacity = interpolate(frame, [45, 58], [0, 1], { extrapolateRight: "clamp" });
  const exitOpacity = interpolate(frame, [durationInFrames - 15, durationInFrames], [1, 0], { extrapolateLeft: "clamp" });

  // Rainbow ring
  const ringAngle = interpolate(frame, [0, durationInFrames], [0, 360]);

  return (
    <AbsoluteFill style={{ opacity: exitOpacity }}>
      <SceneBg style={bgStyle} accent={accent} frame={frame} />
      <FloatingParticles shape={particleShape} count={particleCount} color={accent} frame={frame} />

      {/* Rainbow ring */}
      <div style={{
        position: "absolute", width: 500, height: 500,
        left: "50%", top: "50%", transform: `translate(-50%, -50%) rotate(${ringAngle}deg)`,
        opacity: 0.08,
      }}>
        <Shape type={decorShape} size={500} color={accent} />
      </div>

      <div style={{
        position: "absolute", inset: 0, display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
      }}>
        {/* Headline */}
        <div style={{
          transform: `scale(${headScale})`,
          fontSize: 56, fontWeight: 900, color: "#fff", textAlign: "center",
          lineHeight: 1.05, letterSpacing: "-2px", maxWidth: "80%",
        }}>
          {ctaHeadline}
        </div>

        {/* Subline */}
        <div style={{
          opacity: subOpacity, marginTop: 16,
          fontSize: 22, color: "#888", textAlign: "center", maxWidth: 600,
        }}>
          {ctaSubline}
        </div>

        {/* CTA Button */}
        <div style={{
          opacity: btnOpacity, transform: `scale(${btnScale})`, marginTop: 30,
          padding: "16px 48px", borderRadius: 12,
          background: `linear-gradient(135deg, ${accent}, ${secondary || accent})`,
          fontSize: 20, fontWeight: 700, color: "#fff",
          boxShadow: `0 0 40px ${accent}44, 0 10px 30px ${accent}33`,
        }}>
          {ctaButton}
        </div>

        {/* URL */}
        <div style={{
          opacity: urlOpacity, marginTop: 16,
          fontSize: 14, color: "#555", letterSpacing: 1,
        }}>
          {ctaUrl}
        </div>
      </div>
    </AbsoluteFill>
  );
}

// ─── Main Composition ───

export const SaasDemo: React.FC<SaasDemoProps> = (props) => {
  const { durationInFrames } = useVideoConfig();

  // Calculate scene durations dynamically
  const featureCount = props.features.length;
  const hasStats = props.stats.length > 0;
  const fixedScenes = 3 + (hasStats ? 1 : 0) + 1; // hook + problem + solution + [stats] + cta
  const totalScenes = fixedScenes + featureCount;
  const framesPerScene = Math.floor(durationInFrames / totalScenes);

  let offset = 0;

  return (
    <AbsoluteFill>
      {/* Scene 1: Hook */}
      <Sequence from={offset} durationInFrames={framesPerScene}>
        <HookScene
          hookLine={props.hookLine}
          hookSubline={props.hookSubline}
          accent={props.accentColor}
          secondary={props.secondaryColor}
          particleShape={props.particleShape}
          particleCount={props.particleCount}
          bgStyle={props.bgStyle}
        />
      </Sequence>
      {(offset += framesPerScene)}

      {/* Scene 2: Problem */}
      <Sequence from={offset} durationInFrames={framesPerScene}>
        <ProblemScene
          problemLine={props.problemLine}
          problemDetails={props.problemDetails}
          accent={props.accentColor}
          particleShape={props.particleShape}
          particleCount={props.particleCount}
          bgStyle={props.bgStyle}
        />
      </Sequence>
      {(offset += framesPerScene)}

      {/* Scene 3: Solution Reveal */}
      <Sequence from={offset} durationInFrames={framesPerScene}>
        <SolutionScene
          productName={props.productName}
          logoUrl={props.logoUrl}
          tagline={props.tagline}
          accent={props.accentColor}
          decorShape={props.decorShape}
          particleShape={props.particleShape}
          particleCount={props.particleCount}
          bgStyle={props.bgStyle}
        />
      </Sequence>
      {(offset += framesPerScene)}

      {/* Scenes 4+: Feature Showcases */}
      {props.features.map((feature, i) => {
        const featureOffset = offset + i * framesPerScene;
        return (
          <Sequence key={i} from={featureOffset} durationInFrames={framesPerScene}>
            <FeatureScene
              feature={feature}
              index={i}
              accent={props.accentColor}
              decorShape={props.decorShape}
              bgStyle={props.bgStyle}
            />
          </Sequence>
        );
      })}
      {(offset += featureCount * framesPerScene)}

      {/* Stats Scene (optional) */}
      {hasStats && (
        <Sequence from={offset} durationInFrames={framesPerScene}>
          <StatsScene
            stats={props.stats}
            accent={props.accentColor}
            particleShape={props.particleShape}
            bgStyle={props.bgStyle}
          />
        </Sequence>
      )}
      {hasStats && (offset += framesPerScene)}

      {/* CTA Scene */}
      <Sequence from={offset} durationInFrames={durationInFrames - offset}>
        <CTAScene
          ctaHeadline={props.ctaHeadline}
          ctaSubline={props.ctaSubline}
          ctaButton={props.ctaButton}
          ctaUrl={props.ctaUrl}
          accent={props.accentColor}
          secondary={props.secondaryColor}
          decorShape={props.decorShape}
          particleShape={props.particleShape}
          particleCount={props.particleCount}
          bgStyle={props.bgStyle}
        />
      </Sequence>
    </AbsoluteFill>
  );
};
