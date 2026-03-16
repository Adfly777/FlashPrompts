/**
 * Unimente Promo Video — A cinematic intro showcasing the IDE.
 * Renders a 30-second promo with:
 *   Scene 1: Logo reveal with particle burst (0–4s)
 *   Scene 2: Feature showcase with animated cards (4–16s)
 *   Scene 3: Canvas / AI generation teaser (16–22s)
 *   Scene 4: CTA / Closing (22–30s)
 */
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  Sequence,
} from "remotion";

const FPS = 30;
const ACCENT = "#0078d4";
const RAINBOW = ["#ff6b6b", "#ffa533", "#ffd93d", "#6bff6b", "#6bd1ff", "#a36bff", "#ff6bda"];

// ─── Scene 1: Logo Reveal ───

function LogoScene() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoScale = spring({ frame: frame - 15, fps, config: { damping: 8, stiffness: 60, mass: 1.2 } });
  const glowIntensity = interpolate(frame, [20, 50], [0, 1], { extrapolateRight: "clamp" });
  const tagOpacity = interpolate(frame, [50, 65], [0, 1], { extrapolateRight: "clamp" });
  const tagSpacing = interpolate(frame, [50, 70], [20, 4], { extrapolateRight: "clamp" });

  // Rainbow ring rotation
  const ringAngle = interpolate(frame, [0, 120], [0, 360]);

  // Particles
  const particles = Array.from({ length: 24 }, (_, i) => {
    const angle = (i / 24) * Math.PI * 2;
    const dist = interpolate(frame, [20, 60], [0, 250 + (i % 4) * 60], { extrapolateRight: "clamp" });
    const opacity = interpolate(frame, [20, 70], [0.9, 0], { extrapolateRight: "clamp" });
    return { x: Math.cos(angle) * dist, y: Math.sin(angle) * dist, opacity, size: 2 + (i % 3) * 2 };
  });

  return (
    <AbsoluteFill style={{ background: "#0a0a0a", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
      {/* Rainbow ring */}
      <div style={{
        position: "absolute",
        width: 300, height: 300, borderRadius: "50%",
        background: `conic-gradient(from ${ringAngle}deg, ${RAINBOW.join(", ")}, ${RAINBOW[0]})`,
        opacity: glowIntensity * 0.3,
        filter: "blur(40px)",
        transform: `scale(${1 + glowIntensity * 0.5})`,
      }} />

      {/* Particles */}
      {particles.map((p, i) => (
        <div key={i} style={{
          position: "absolute", width: p.size, height: p.size, borderRadius: "50%",
          background: RAINBOW[i % RAINBOW.length], opacity: p.opacity,
          transform: `translate(${p.x}px, ${p.y}px)`,
          boxShadow: `0 0 8px ${RAINBOW[i % RAINBOW.length]}`,
        }} />
      ))}

      {/* U logo blocks */}
      <div style={{ transform: `scale(${logoScale})`, position: "relative", width: 120, height: 140, marginBottom: 20 }}>
        {/* Left pillar */}
        <div style={{ position: "absolute", left: 10, top: 0, width: 30, height: 40, background: "#fff", borderRadius: 4 }} />
        <div style={{ position: "absolute", left: 10, top: 45, width: 30, height: 40, background: "#fff", borderRadius: 4 }} />
        <div style={{ position: "absolute", left: 10, top: 90, width: 30, height: 30, background: "#fff", borderRadius: 4 }} />
        {/* Right pillar */}
        <div style={{ position: "absolute", right: 10, top: 0, width: 30, height: 40, background: "#fff", borderRadius: 4 }} />
        <div style={{ position: "absolute", right: 10, top: 45, width: 30, height: 40, background: "#fff", borderRadius: 4 }} />
        <div style={{ position: "absolute", right: 10, top: 90, width: 30, height: 30, background: "#fff", borderRadius: 4 }} />
        {/* Bottom curve */}
        <div style={{ position: "absolute", left: 10, bottom: 0, width: 30, height: 25, background: "#fff", borderRadius: "0 0 4px 15px" }} />
        <div style={{ position: "absolute", left: 45, bottom: 0, width: 30, height: 20, background: "#fff", borderRadius: 4 }} />
        <div style={{ position: "absolute", right: 10, bottom: 0, width: 30, height: 25, background: "#fff", borderRadius: "0 0 15px 4px" }} />
      </div>

      <div style={{
        fontSize: 64, fontWeight: 900, color: "#fff", letterSpacing: "-2px",
        textShadow: `0 0 ${40 * glowIntensity}px ${ACCENT}88`,
        transform: `scale(${logoScale})`,
      }}>
        Unimente
      </div>

      <div style={{
        opacity: tagOpacity, fontSize: 18, fontWeight: 400, color: "#888",
        textTransform: "uppercase", letterSpacing: tagSpacing, marginTop: 16,
      }}>
        Build anything, powered by AI
      </div>
    </AbsoluteFill>
  );
}

// ─── Scene 2: Features ───

const FEATURES = [
  { icon: "🤖", title: "Agentic AI", desc: "Plan → Execute → Self-correct. Multi-model orchestration.", color: "#ff6b6b" },
  { icon: "🎨", title: "Creative Canvas", desc: "Generate images & videos with Flux, Kling, Veo.", color: "#ffa533" },
  { icon: "🎬", title: "Video Studio", desc: "Remotion-powered motion graphics. All in-house.", color: "#a36bff" },
  { icon: "🔑", title: "Bring Your Own Keys", desc: "Your API keys. Your data. 100% local-first.", color: "#6bff6b" },
  { icon: "🧩", title: "MCP Plugins", desc: "Same plugin architecture as Claude Code.", color: "#6bd1ff" },
  { icon: "🧠", title: "Knowledge Base", desc: "Persistent memory across sessions.", color: "#ff6bda" },
];

function FeaturesScene() {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const headlineSpring = spring({ frame, fps, config: { damping: 14 } });

  return (
    <AbsoluteFill style={{ background: "#0a0a0a", padding: 80 }}>
      {/* Grid bg */}
      <div style={{
        position: "absolute", inset: 0,
        backgroundImage: `linear-gradient(${ACCENT}08 1px, transparent 1px), linear-gradient(90deg, ${ACCENT}08 1px, transparent 1px)`,
        backgroundSize: "50px 50px",
      }} />

      <div style={{
        fontSize: 48, fontWeight: 800, color: "#fff", textAlign: "center", marginBottom: 60,
        transform: `scale(${headlineSpring})`, opacity: headlineSpring,
      }}>
        Everything You Need. One IDE.
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 24, justifyContent: "center" }}>
        {FEATURES.map((f, i) => {
          const enterFrame = 20 + i * 15;
          const s = spring({ frame: frame - enterFrame, fps, config: { damping: 12, stiffness: 80 } });
          const opacity = interpolate(frame, [enterFrame, enterFrame + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <div key={i} style={{
              width: 260, padding: 24, borderRadius: 12,
              background: `${f.color}10`, border: `1px solid ${f.color}33`,
              transform: `scale(${s}) translateY(${(1 - s) * 30}px)`, opacity,
              boxShadow: `0 0 20px ${f.color}15`,
            }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>{f.icon}</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: f.color, marginBottom: 4 }}>{f.title}</div>
              <div style={{ fontSize: 13, color: "#999", lineHeight: 1.4 }}>{f.desc}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
}

// ─── Scene 3: AI Canvas Teaser ───

function CanvasScene() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const containerSpring = spring({ frame, fps, config: { damping: 14 } });

  // Simulated generation progress bar
  const progress = interpolate(frame, [30, 120], [0, 100], { extrapolateRight: "clamp" });

  // Rainbow bar
  const barColors = RAINBOW.join(", ");

  return (
    <AbsoluteFill style={{ background: "#0a0a0a", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ transform: `scale(${containerSpring})`, textAlign: "center" }}>
        <div style={{ fontSize: 40, fontWeight: 800, color: "#fff", marginBottom: 8 }}>
          AI-Powered Creation
        </div>
        <div style={{ fontSize: 18, color: "#888", marginBottom: 40 }}>
          Type a prompt. Get stunning visuals in seconds.
        </div>

        {/* Fake generation UI */}
        <div style={{
          width: 600, background: "#1e1e1e", borderRadius: 12,
          border: "1px solid #333", padding: 24, textAlign: "left",
        }}>
          <div style={{ fontSize: 13, color: "#aaa", marginBottom: 12, fontFamily: "monospace" }}>
            "A futuristic city skyline at sunset, cyberpunk style, 8K"
          </div>

          {/* Progress bar */}
          <div style={{ width: "100%", height: 6, background: "#252525", borderRadius: 3, overflow: "hidden" }}>
            <div style={{
              width: `${progress}%`,
              height: "100%",
              background: `linear-gradient(90deg, ${barColors})`,
              borderRadius: 3,
              transition: "width 0.1s",
              boxShadow: progress > 50 ? `0 0 12px ${RAINBOW[2]}66` : "none",
            }} />
          </div>

          <div style={{ fontSize: 11, color: "#555", marginTop: 8 }}>
            {progress < 100 ? `Generating... ${Math.round(progress)}%` : "✨ Done!"}
          </div>

          {/* Fake result thumbnail */}
          {progress >= 90 && (
            <div style={{
              marginTop: 16, width: "100%", height: 200, borderRadius: 8,
              background: "linear-gradient(135deg, #1a0533 0%, #0a1628 30%, #1a2a3e 60%, #ff6b6b22 100%)",
              opacity: interpolate(frame, [120, 135], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
              display: "flex", alignItems: "center", justifyContent: "center",
              border: "1px solid #333",
            }}>
              <div style={{ fontSize: 48 }}>🌆</div>
            </div>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
}

// ─── Scene 4: CTA ───

function CTAScene() {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const scale = spring({ frame: frame - 10, fps, config: { damping: 10, stiffness: 60 } });
  const btnOpacity = interpolate(frame, [40, 55], [0, 1], { extrapolateRight: "clamp" });
  const outroOpacity = interpolate(frame, [durationInFrames - 15, durationInFrames], [1, 0], { extrapolateLeft: "clamp" });

  // Rainbow angle
  const angle = interpolate(frame, [0, durationInFrames], [0, 360]);

  return (
    <AbsoluteFill style={{
      background: "#0a0a0a", display: "flex", alignItems: "center", justifyContent: "center",
      flexDirection: "column", opacity: outroOpacity,
    }}>
      {/* Rainbow glow */}
      <div style={{
        position: "absolute", width: 600, height: 600, borderRadius: "50%",
        background: `conic-gradient(from ${angle}deg, ${RAINBOW.join(", ")}, ${RAINBOW[0]})`,
        opacity: 0.08, filter: "blur(80px)",
      }} />

      <div style={{
        transform: `scale(${scale})`, fontSize: 56, fontWeight: 900, color: "#fff",
        textAlign: "center", lineHeight: 1.1, letterSpacing: "-1px",
      }}>
        Build the Future.
        <br />
        <span style={{ color: ACCENT }}>Your Keys. Your Way.</span>
      </div>

      <div style={{
        opacity: btnOpacity, marginTop: 40, padding: "14px 40px",
        background: `linear-gradient(135deg, ${ACCENT}, #00a2ff)`,
        borderRadius: 12, fontSize: 20, fontWeight: 700, color: "#fff",
        boxShadow: `0 0 40px ${ACCENT}44`,
      }}>
        Get Started — It's Free
      </div>

      <div style={{ opacity: btnOpacity, marginTop: 20, fontSize: 14, color: "#666" }}>
        github.com/Adfly777/Unimente-Agentic
      </div>
    </AbsoluteFill>
  );
}

// ─── Main Composition ───

export const UnimentePromo: React.FC = () => {
  return (
    <AbsoluteFill>
      <Sequence from={0} durationInFrames={4 * FPS}>
        <LogoScene />
      </Sequence>
      <Sequence from={4 * FPS} durationInFrames={12 * FPS}>
        <FeaturesScene />
      </Sequence>
      <Sequence from={16 * FPS} durationInFrames={6 * FPS}>
        <CanvasScene />
      </Sequence>
      <Sequence from={22 * FPS} durationInFrames={8 * FPS}>
        <CTAScene />
      </Sequence>
    </AbsoluteFill>
  );
};
