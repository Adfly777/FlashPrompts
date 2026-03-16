/**
 * Video Studio — Remotion-powered motion graphics workspace.
 * Pick a template, customize properties, preview live, export MP4.
 * Now with: shape selector, URL-to-Video generator, particle customization.
 */
import { useState, useMemo } from "react";
import { Player } from "@remotion/player";
import {
  Play, Square, Download, RefreshCw,
  Smartphone, Monitor, Layout, Palette, Type,
  ImageIcon, Sparkles, ChevronRight, Clapperboard,
  Globe, Loader2, Link2, Shapes,
} from "lucide-react";

import { ProductShowcase, type ProductShowcaseProps } from "./compositions/ProductShowcase";
import { FeatureHighlight, type FeatureHighlightProps, type FeatureItem } from "./compositions/FeatureHighlight";
import { TextReveal, type TextRevealProps } from "./compositions/TextReveal";
import { SocialPost, type SocialPostProps } from "./compositions/SocialPost";
import { LogoReveal, type LogoRevealProps } from "./compositions/LogoReveal";
import { UrlShowcase, type UrlShowcaseProps } from "./compositions/UrlShowcase";
import { SaasDemo, type SaasDemoProps, type DemoFeature, type DemoStat } from "./compositions/SaasDemo";
import { SHAPE_OPTIONS, type ShapeType } from "./compositions/Shapes";
import { scrapeUrl } from "./urlScraper";

// ─── Template Registry ───

type TemplateId = "saas-demo" | "product" | "features" | "text-reveal" | "social" | "logo-reveal" | "url-video";

interface TemplateMeta {
  id: TemplateId;
  name: string;
  description: string;
  icon: string;
  defaultWidth: number;
  defaultHeight: number;
  defaultDuration: number;
  color: string;
}

const TEMPLATES: TemplateMeta[] = [
  { id: "saas-demo", name: "SaaS Product Demo", description: "Full cinematic demo: hook → problem → solution → features → CTA", icon: "🚀", defaultWidth: 1920, defaultHeight: 1080, defaultDuration: 15, color: "#ffa533" },
  { id: "url-video", name: "URL → Video", description: "Paste a URL, auto-generate a video", icon: "🌐", defaultWidth: 1920, defaultHeight: 1080, defaultDuration: 10, color: "#22c55e" },
  { id: "product", name: "Product Showcase", description: "Hero product with zoom-in + floating animation", icon: "🎁", defaultWidth: 1920, defaultHeight: 1080, defaultDuration: 5, color: "#0078d4" },
  { id: "features", name: "Feature Highlight", description: "Animated feature cards for product demos", icon: "✨", defaultWidth: 1920, defaultHeight: 1080, defaultDuration: 6, color: "#ffa533" },
  { id: "text-reveal", name: "Text Reveal", description: "Cinematic word-by-word text animation", icon: "📝", defaultWidth: 1920, defaultHeight: 1080, defaultDuration: 4, color: "#a36bff" },
  { id: "social", name: "Social Post", description: "9:16 vertical for Reels / TikTok / Shorts", icon: "📱", defaultWidth: 1080, defaultHeight: 1920, defaultDuration: 5, color: "#ff6b6b" },
  { id: "logo-reveal", name: "Logo Reveal", description: "Cinematic logo intro with particle burst", icon: "💎", defaultWidth: 1920, defaultHeight: 1080, defaultDuration: 4, color: "#6bd1ff" },
];

// ─── Default Props ───

const defaultSaasDemoProps: SaasDemoProps = {
  productName: "Unimente",
  logoUrl: "",
  tagline: "The all-in-one agentic IDE",
  accentColor: "#0078d4",
  secondaryColor: "#a36bff",
  hookLine: "What if your IDE could think?",
  hookSubline: "Meet the AI-powered workspace that plans, builds, and ships — on autopilot.",
  problemLine: "Devs juggle too many tools",
  problemDetails: "Separate editors, terminals, AI chats, image generators, video tools. Context switching kills productivity.",
  features: [
    { icon: "🤖", title: "Agentic AI Orchestration", description: "Multi-model agents that plan, execute, and self-correct. LangGraph + LiteLLM powering autonomous workflows.", color: "#ff6b6b" },
    { icon: "🎨", title: "Creative Canvas", description: "Generate images with Flux & Nano Banana. Create videos with Kling 3.0 & Veo 3.1. All from one panel.", color: "#ffa533" },
    { icon: "🎬", title: "Video Studio", description: "Remotion-powered motion graphics. Create product demos, social content, and promo videos — in-house.", color: "#a36bff" },
    { icon: "🔑", title: "Bring Your Own Keys", description: "Your API keys never leave your machine. Connect OpenAI, Anthropic, Gemini, or run Ollama locally.", color: "#6bff6b" },
    { icon: "🧩", title: "MCP Plugin Architecture", description: "Same open plugin standard as Claude Code. Any MCP server works instantly with Unimente.", color: "#6bd1ff" },
    { icon: "🧠", title: "Persistent Knowledge", description: "Your AI remembers across sessions. Build up context, patterns, and insights that compound over time.", color: "#ff6bda" },
  ],
  stats: [
    { value: "6+", label: "AI Models", color: "#ff6b6b" },
    { value: "100%", label: "Local-First", color: "#6bff6b" },
    { value: "0", label: "Data Sent", color: "#6bd1ff" },
  ],
  ctaHeadline: "Build the Future.\nYour Keys. Your Way.",
  ctaSubline: "Open source. Local-first. Bring your own models.",
  ctaButton: "Get Started — Free",
  ctaUrl: "github.com/Adfly777/Unimente-Agentic",
  particleShape: "hexagon",
  decorShape: "hexagon",
  particleCount: 12,
  bgStyle: "mesh",
};

const defaultProductProps: ProductShowcaseProps = {
  headline: "Your Product Name",
  subheadline: "The future of innovation starts here",
  productImageUrl: "",
  accentColor: "#0078d4",
  bgColor: "#0a0a0a",
  particleShape: "circle",
  particleCount: 8,
};

const defaultFeatureProps: FeatureHighlightProps = {
  headline: "Why Choose Us?",
  features: [
    { icon: "⚡", title: "Lightning Fast", description: "Built for speed from the ground up" },
    { icon: "🔒", title: "Secure by Default", description: "End-to-end encryption everywhere" },
    { icon: "🎨", title: "Beautiful Design", description: "Crafted with attention to detail" },
  ],
  accentColor: "#ffa533",
  bgColor: "#0a0a0a",
};

const defaultTextRevealProps: TextRevealProps = {
  lines: ["Build Something", "Extraordinary"],
  accentColor: "#a36bff",
  bgColor: "#0a0a0a",
};

const defaultSocialProps: SocialPostProps = {
  topText: "Coming Soon",
  mainText: "THE NEXT BIG THING",
  bottomText: "Stay tuned for something amazing ✨",
  accentColor: "#ff6b6b",
  bgGradient: ["#1a0533", "#0a1628"],
  particleShape: "circle",
  decorShape: "ring",
  particleCount: 12,
};

const defaultLogoProps: LogoRevealProps = {
  logoText: "Unimente",
  tagline: "Build anything, powered by AI",
  accentColor: "#6bd1ff",
  bgColor: "#0a0a0a",
  particleShape: "circle",
  burstShape: "ring",
};

const defaultUrlProps: UrlShowcaseProps = {
  title: "",
  description: "",
  ogImage: "",
  favicon: "",
  siteName: "",
  domain: "",
  themeColor: "#0078d4",
  headings: [],
  features: [],
  ctaText: "Check It Out",
  particleShape: "circle",
  decorShape: "hexagon",
  particleCount: 16,
};

// ─── Aspect Ratio Presets ───

const ASPECT_RATIOS = [
  { id: "16:9", label: "Landscape", icon: Monitor, w: 1920, h: 1080 },
  { id: "1:1", label: "Square", icon: Layout, w: 1080, h: 1080 },
  { id: "9:16", label: "Portrait", icon: Smartphone, w: 1080, h: 1920 },
];

// ─── Component ───

export function StudioPanel() {
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateId>("saas-demo");
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(15);
  const [aspectRatio, setAspectRatio] = useState("16:9");
  const FPS = 30;

  // URL-to-Video state
  const [urlInput, setUrlInput] = useState("");
  const [isFetching, setIsFetching] = useState(false);
  const [fetchError, setFetchError] = useState("");

  // Props state
  const [saasDemoProps, setSaasDemoProps] = useState(defaultSaasDemoProps);
  const [productProps, setProductProps] = useState(defaultProductProps);
  const [featureProps, setFeatureProps] = useState(defaultFeatureProps);
  const [textRevealProps, setTextRevealProps] = useState(defaultTextRevealProps);
  const [socialProps, setSocialProps] = useState(defaultSocialProps);
  const [logoProps, setLogoProps] = useState(defaultLogoProps);
  const [urlProps, setUrlProps] = useState(defaultUrlProps);

  const tmpl = TEMPLATES.find((t) => t.id === selectedTemplate)!;

  const dims = useMemo(() => {
    const ar = ASPECT_RATIOS.find((a) => a.id === aspectRatio);
    return ar || ASPECT_RATIOS[0];
  }, [aspectRatio]);

  // Handle URL fetch
  const handleFetchUrl = async () => {
    if (!urlInput.trim()) return;
    setIsFetching(true);
    setFetchError("");
    try {
      const data = await scrapeUrl(urlInput.trim());
      setUrlProps({
        ...data,
        ctaText: `Check out ${data.siteName}`,
        particleShape: urlProps.particleShape,
        decorShape: urlProps.decorShape,
        particleCount: urlProps.particleCount,
      });
    } catch (err) {
      setFetchError(err instanceof Error ? err.message : "Failed to fetch URL");
    } finally {
      setIsFetching(false);
    }
  };

  const { CompositionComponent, compositionProps } = useMemo(() => {
    switch (selectedTemplate) {
      case "saas-demo":
        return { CompositionComponent: SaasDemo, compositionProps: saasDemoProps };
      case "product":
        return { CompositionComponent: ProductShowcase, compositionProps: productProps };
      case "features":
        return { CompositionComponent: FeatureHighlight, compositionProps: featureProps };
      case "text-reveal":
        return { CompositionComponent: TextReveal, compositionProps: textRevealProps };
      case "social":
        return { CompositionComponent: SocialPost, compositionProps: socialProps };
      case "logo-reveal":
        return { CompositionComponent: LogoReveal, compositionProps: logoProps };
      case "url-video":
        return { CompositionComponent: UrlShowcase, compositionProps: urlProps };
      default:
        return { CompositionComponent: ProductShowcase, compositionProps: productProps };
    }
  }, [selectedTemplate, saasDemoProps, productProps, featureProps, textRevealProps, socialProps, logoProps, urlProps]);

  return (
    <div style={{ height: "100%", display: "flex", background: "#1a1a1a" }}>
      {/* Left: Template Gallery */}
      <div style={{ width: 260, borderRight: "1px solid #2a2a2a", display: "flex", flexDirection: "column", overflow: "hidden", flexShrink: 0 }}>
        <div style={{ padding: "16px 16px 12px", borderBottom: "1px solid #2a2a2a", display: "flex", alignItems: "center", gap: 8 }}>
          <Clapperboard size={16} color="#ffa533" />
          <span style={{ fontSize: 13, fontWeight: 700, color: "#e0e0e0" }}>Video Studio</span>
        </div>

        <div style={{ flex: 1, overflow: "auto", padding: 8 }}>
          <div style={{ fontSize: 10, color: "#666", textTransform: "uppercase", letterSpacing: 1, padding: "8px 8px 6px", fontWeight: 600 }}>
            Templates
          </div>
          {TEMPLATES.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                setSelectedTemplate(t.id);
                setDuration(t.defaultDuration);
                if (t.id === "social") setAspectRatio("9:16");
                else setAspectRatio("16:9");
              }}
              style={{
                width: "100%", display: "flex", alignItems: "center", gap: 10,
                padding: "10px 12px",
                background: selectedTemplate === t.id ? `${t.color}18` : "transparent",
                border: selectedTemplate === t.id ? `1px solid ${t.color}44` : "1px solid transparent",
                borderRadius: 8, cursor: "pointer", marginBottom: 4, transition: "all 0.15s",
              }}
            >
              <span style={{ fontSize: 22 }}>{t.icon}</span>
              <div style={{ textAlign: "left" }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: selectedTemplate === t.id ? t.color : "#ccc" }}>{t.name}</div>
                <div style={{ fontSize: 10, color: "#666", marginTop: 2 }}>{t.description}</div>
              </div>
              {selectedTemplate === t.id && <ChevronRight size={14} color={t.color} style={{ marginLeft: "auto" }} />}
            </button>
          ))}
        </div>

        {/* Duration & Aspect Ratio */}
        <div style={{ padding: 12, borderTop: "1px solid #2a2a2a" }}>
          <div style={{ fontSize: 10, color: "#666", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8, fontWeight: 600 }}>Settings</div>

          <div style={{ marginBottom: 10 }}>
            <label style={{ fontSize: 11, color: "#888", display: "block", marginBottom: 4 }}>Duration</label>
            <div style={{ display: "flex", gap: 4 }}>
              {[3, 5, 8, 10, 15].map((d) => (
                <button key={d} onClick={() => setDuration(d)} style={{
                  flex: 1, padding: "4px 0", fontSize: 11,
                  fontWeight: duration === d ? 700 : 400,
                  background: duration === d ? `${tmpl.color}22` : "#252525",
                  border: duration === d ? `1px solid ${tmpl.color}66` : "1px solid #333",
                  borderRadius: 4, color: duration === d ? tmpl.color : "#888", cursor: "pointer",
                }}>{d}s</button>
              ))}
            </div>
          </div>

          <div>
            <label style={{ fontSize: 11, color: "#888", display: "block", marginBottom: 4 }}>Aspect Ratio</label>
            <div style={{ display: "flex", gap: 4 }}>
              {ASPECT_RATIOS.map((ar) => (
                <button key={ar.id} onClick={() => setAspectRatio(ar.id)} style={{
                  flex: 1, padding: "4px 0", fontSize: 10,
                  fontWeight: aspectRatio === ar.id ? 700 : 400,
                  background: aspectRatio === ar.id ? `${tmpl.color}22` : "#252525",
                  border: aspectRatio === ar.id ? `1px solid ${tmpl.color}66` : "1px solid #333",
                  borderRadius: 4, color: aspectRatio === ar.id ? tmpl.color : "#888",
                  cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 4,
                }}>
                  <ar.icon size={10} />{ar.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Center: Player */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <div style={{
          flex: 1, display: "flex", alignItems: "center", justifyContent: "center",
          background: "#111", position: "relative", overflow: "hidden",
        }}>
          <div style={{
            position: "absolute", inset: 0,
            backgroundImage: "linear-gradient(45deg, #1a1a1a 25%, transparent 25%), linear-gradient(-45deg, #1a1a1a 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #1a1a1a 75%), linear-gradient(-45deg, transparent 75%, #1a1a1a 75%)",
            backgroundSize: "20px 20px", backgroundPosition: "0 0, 0 10px, 10px -10px, -10px 0px", opacity: 0.3,
          }} />

          {/* Show prompt if URL template selected but no data yet */}
          {selectedTemplate === "url-video" && !urlProps.title ? (
            <div style={{ textAlign: "center", color: "#555", zIndex: 1 }}>
              <Globe size={48} style={{ marginBottom: 12, opacity: 0.3 }} />
              <div style={{ fontSize: 14 }}>Paste a URL in the properties panel →</div>
              <div style={{ fontSize: 11, marginTop: 4 }}>We'll auto-generate a video from it</div>
            </div>
          ) : (
            <div style={{ position: "relative", boxShadow: "0 20px 60px rgba(0,0,0,0.5)", borderRadius: 4, overflow: "hidden" }}>
              <Player
                component={CompositionComponent as React.ComponentType<Record<string, unknown>>}
                inputProps={compositionProps as Record<string, unknown>}
                durationInFrames={duration * FPS}
                compositionWidth={dims.w}
                compositionHeight={dims.h}
                fps={FPS}
                style={{
                  width: aspectRatio === "9:16" ? 270 : aspectRatio === "1:1" ? 400 : 560,
                  height: aspectRatio === "9:16" ? 480 : aspectRatio === "1:1" ? 400 : 315,
                }}
                controls
                autoPlay={isPlaying}
                loop
              />
            </div>
          )}
        </div>

        {/* Playback toolbar */}
        <div style={{
          height: 48, borderTop: "1px solid #2a2a2a", display: "flex",
          alignItems: "center", justifyContent: "center", gap: 12, background: "#1a1a1a", padding: "0 16px",
        }}>
          <button onClick={() => setIsPlaying(!isPlaying)} style={{
            display: "flex", alignItems: "center", gap: 6, padding: "6px 16px",
            background: `${tmpl.color}22`, border: `1px solid ${tmpl.color}55`,
            borderRadius: 6, color: tmpl.color, cursor: "pointer", fontSize: 12, fontWeight: 600,
          }}>
            {isPlaying ? <Square size={14} /> : <Play size={14} />}
            {isPlaying ? "Stop" : "Play"}
          </button>
          <button onClick={() => setIsPlaying(false)} style={{
            display: "flex", alignItems: "center", gap: 6, padding: "6px 12px",
            background: "#252525", border: "1px solid #333", borderRadius: 6, color: "#888", cursor: "pointer", fontSize: 12,
          }}>
            <RefreshCw size={12} /> Reset
          </button>
          <div style={{ flex: 1 }} />
          <span style={{ fontSize: 11, color: "#555" }}>{dims.w}×{dims.h} · {FPS}fps · {duration}s · {duration * FPS} frames</span>
          <div style={{ flex: 1 }} />
          <button style={{
            display: "flex", alignItems: "center", gap: 6, padding: "6px 16px",
            background: "#0078d422", border: "1px solid #0078d455", borderRadius: 6,
            color: "#0078d4", cursor: "pointer", fontSize: 12, fontWeight: 600,
          }} title="Export requires FFmpeg installed locally.">
            <Download size={14} /> Export MP4
          </button>
        </div>
      </div>

      {/* Right: Properties Panel */}
      <div style={{ width: 300, borderLeft: "1px solid #2a2a2a", display: "flex", flexDirection: "column", overflow: "auto", flexShrink: 0 }}>
        <div style={{ padding: "16px 16px 12px", borderBottom: "1px solid #2a2a2a", display: "flex", alignItems: "center", gap: 8 }}>
          <Palette size={14} color={tmpl.color} />
          <span style={{ fontSize: 13, fontWeight: 700, color: "#e0e0e0" }}>Properties</span>
        </div>

        <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 14 }}>
          {selectedTemplate === "saas-demo" && (
            <SaasDemoProperties props={saasDemoProps} onChange={setSaasDemoProps} />
          )}
          {selectedTemplate === "url-video" && (
            <UrlVideoProperties
              props={urlProps}
              onChange={setUrlProps}
              urlInput={urlInput}
              setUrlInput={setUrlInput}
              onFetch={handleFetchUrl}
              isFetching={isFetching}
              fetchError={fetchError}
            />
          )}
          {selectedTemplate === "product" && (
            <ProductProperties props={productProps} onChange={setProductProps} />
          )}
          {selectedTemplate === "features" && (
            <FeatureProperties props={featureProps} onChange={setFeatureProps} />
          )}
          {selectedTemplate === "text-reveal" && (
            <TextRevealProperties props={textRevealProps} onChange={setTextRevealProps} />
          )}
          {selectedTemplate === "social" && (
            <SocialProperties props={socialProps} onChange={setSocialProps} />
          )}
          {selectedTemplate === "logo-reveal" && (
            <LogoProperties props={logoProps} onChange={setLogoProps} />
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Shared UI Components ───

const inputStyle: React.CSSProperties = {
  width: "100%", background: "#252525", border: "1px solid #333",
  borderRadius: 6, padding: "8px 10px", color: "#ccc", fontSize: 12, outline: "none",
};

const labelStyle: React.CSSProperties = {
  fontSize: 11, color: "#888", marginBottom: 4, display: "flex", alignItems: "center", gap: 4,
};

function Field({ label, value, onChange, icon, multiline, placeholder }: {
  label: string; value: string; onChange: (v: string) => void;
  icon?: React.ReactNode; multiline?: boolean; placeholder?: string;
}) {
  return (
    <div>
      <label style={labelStyle}>{icon}{label}</label>
      {multiline ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={3}
          style={{ ...inputStyle, resize: "vertical" }} placeholder={placeholder} />
      ) : (
        <input value={value} onChange={(e) => onChange(e.target.value)} style={inputStyle} placeholder={placeholder} />
      )}
    </div>
  );
}

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label style={labelStyle}><Palette size={10} />{label}</label>
      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)}
          style={{ width: 32, height: 32, border: "none", background: "none", cursor: "pointer", padding: 0 }} />
        <input value={value} onChange={(e) => onChange(e.target.value)} style={{ ...inputStyle, flex: 1 }} />
      </div>
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      fontSize: 10, color: "#555", textTransform: "uppercase", letterSpacing: 1,
      fontWeight: 600, paddingTop: 8, borderTop: "1px solid #2a2a2a",
    }}>{children}</div>
  );
}

/** Shape picker — visual grid of shape options */
function ShapeSelector({ label, value, onChange }: {
  label: string; value: ShapeType; onChange: (v: ShapeType) => void;
}) {
  return (
    <div>
      <label style={labelStyle}><Shapes size={10} />{label}</label>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
        {SHAPE_OPTIONS.map((s) => (
          <button
            key={s.id}
            onClick={() => onChange(s.id)}
            title={s.label}
            style={{
              width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 16, cursor: "pointer", borderRadius: 6,
              background: value === s.id ? "#0078d422" : "#252525",
              border: value === s.id ? "1px solid #0078d466" : "1px solid #333",
              color: value === s.id ? "#fff" : "#888",
              transition: "all 0.15s",
            }}
          >
            {s.preview}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Particle count slider */
function ParticleCountField({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div>
      <label style={labelStyle}><Sparkles size={10} />Particle Count: {value}</label>
      <input
        type="range" min={0} max={30} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ width: "100%", accentColor: "#0078d4" }}
      />
    </div>
  );
}

// ─── Template-specific Editors ───

function UrlVideoProperties({ props, onChange, urlInput, setUrlInput, onFetch, isFetching, fetchError }: {
  props: UrlShowcaseProps; onChange: (p: UrlShowcaseProps) => void;
  urlInput: string; setUrlInput: (v: string) => void;
  onFetch: () => void; isFetching: boolean; fetchError: string;
}) {
  return (
    <>
      {/* URL Input */}
      <div>
        <label style={labelStyle}><Globe size={10} />Website URL</label>
        <div style={{ display: "flex", gap: 6 }}>
          <input
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://example.com"
            style={{ ...inputStyle, flex: 1 }}
            onKeyDown={(e) => e.key === "Enter" && onFetch()}
          />
          <button
            onClick={onFetch}
            disabled={isFetching}
            style={{
              padding: "8px 14px", borderRadius: 6, border: "1px solid #22c55e55",
              background: "#22c55e22", color: "#22c55e", cursor: isFetching ? "wait" : "pointer",
              fontSize: 11, fontWeight: 600, display: "flex", alignItems: "center", gap: 4, whiteSpace: "nowrap",
            }}
          >
            {isFetching ? <><Loader2 size={12} style={{ animation: "spin 1s linear infinite" }} /> Fetching...</> :
              <><Link2 size={12} /> Fetch</>}
          </button>
        </div>
        {fetchError && <div style={{ fontSize: 10, color: "#e64545", marginTop: 4 }}>{fetchError}</div>}
      </div>

      {/* Fetched data preview */}
      {props.title && (
        <div style={{
          padding: 10, background: "#22c55e08", border: "1px solid #22c55e22",
          borderRadius: 8, fontSize: 11,
        }}>
          <div style={{ fontWeight: 700, color: "#22c55e", marginBottom: 4 }}>✓ Data loaded from {props.domain}</div>
          <div style={{ color: "#888" }}>
            {props.ogImage && "📷 OG Image found · "}
            {props.features.length} features · {props.headings.length} headings
          </div>
        </div>
      )}

      {/* Editable fields */}
      <Field label="Title" value={props.title} onChange={(v) => onChange({ ...props, title: v })} icon={<Type size={10} />} />
      <Field label="Description" value={props.description} onChange={(v) => onChange({ ...props, description: v })} multiline icon={<Type size={10} />} />
      <Field label="CTA Text" value={props.ctaText} onChange={(v) => onChange({ ...props, ctaText: v })} icon={<Type size={10} />} />
      <Field label="OG Image URL" value={props.ogImage} onChange={(v) => onChange({ ...props, ogImage: v })} icon={<ImageIcon size={10} />} />

      <SectionLabel>Shapes & Particles</SectionLabel>
      <ShapeSelector label="Particle Shape" value={props.particleShape} onChange={(v) => onChange({ ...props, particleShape: v })} />
      <ShapeSelector label="Decoration Shape" value={props.decorShape} onChange={(v) => onChange({ ...props, decorShape: v })} />
      <ParticleCountField value={props.particleCount} onChange={(v) => onChange({ ...props, particleCount: v })} />

      <SectionLabel>Colors</SectionLabel>
      <ColorField label="Theme Color" value={props.themeColor} onChange={(v) => onChange({ ...props, themeColor: v })} />
    </>
  );
}

function ProductProperties({ props, onChange }: { props: ProductShowcaseProps; onChange: (p: ProductShowcaseProps) => void }) {
  return (
    <>
      <Field label="Headline" value={props.headline} onChange={(v) => onChange({ ...props, headline: v })} icon={<Type size={10} />} />
      <Field label="Subheadline" value={props.subheadline} onChange={(v) => onChange({ ...props, subheadline: v })} icon={<Type size={10} />} />
      <Field label="Product Image URL" value={props.productImageUrl} onChange={(v) => onChange({ ...props, productImageUrl: v })} icon={<ImageIcon size={10} />} />
      <SectionLabel>Shapes & Particles</SectionLabel>
      <ShapeSelector label="Particle Shape" value={props.particleShape} onChange={(v) => onChange({ ...props, particleShape: v })} />
      <ParticleCountField value={props.particleCount} onChange={(v) => onChange({ ...props, particleCount: v })} />
      <SectionLabel>Colors</SectionLabel>
      <ColorField label="Accent Color" value={props.accentColor} onChange={(v) => onChange({ ...props, accentColor: v })} />
      <ColorField label="Background" value={props.bgColor} onChange={(v) => onChange({ ...props, bgColor: v })} />
    </>
  );
}

function FeatureProperties({ props, onChange }: { props: FeatureHighlightProps; onChange: (p: FeatureHighlightProps) => void }) {
  const updateFeature = (idx: number, field: keyof FeatureItem, value: string) => {
    const features = [...props.features];
    features[idx] = { ...features[idx], [field]: value };
    onChange({ ...props, features });
  };
  const addFeature = () => {
    onChange({ ...props, features: [...props.features, { icon: "🔥", title: "New Feature", description: "Description here" }] });
  };
  const removeFeature = (idx: number) => {
    onChange({ ...props, features: props.features.filter((_, i) => i !== idx) });
  };

  return (
    <>
      <Field label="Headline" value={props.headline} onChange={(v) => onChange({ ...props, headline: v })} icon={<Type size={10} />} />
      <SectionLabel>Features</SectionLabel>
      {props.features.map((f, i) => (
        <div key={i} style={{ padding: 8, background: "#1e1e1e", borderRadius: 6, marginBottom: 4 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
            <input value={f.icon} onChange={(e) => updateFeature(i, "icon", e.target.value)} style={{ ...inputStyle, width: 40, textAlign: "center" }} />
            <input value={f.title} onChange={(e) => updateFeature(i, "title", e.target.value)} style={{ ...inputStyle, flex: 1 }} />
            <button onClick={() => removeFeature(i)} style={{ background: "none", border: "none", color: "#666", cursor: "pointer", fontSize: 16 }}>×</button>
          </div>
          <input value={f.description} onChange={(e) => updateFeature(i, "description", e.target.value)} style={inputStyle} placeholder="Description..." />
        </div>
      ))}
      <button onClick={addFeature} style={{
        width: "100%", padding: "6px", background: "#252525", border: "1px dashed #444",
        borderRadius: 6, color: "#888", cursor: "pointer", fontSize: 11,
      }}>+ Add Feature</button>
      <SectionLabel>Colors</SectionLabel>
      <ColorField label="Accent Color" value={props.accentColor} onChange={(v) => onChange({ ...props, accentColor: v })} />
      <ColorField label="Background" value={props.bgColor} onChange={(v) => onChange({ ...props, bgColor: v })} />
    </>
  );
}

function TextRevealProperties({ props, onChange }: { props: TextRevealProps; onChange: (p: TextRevealProps) => void }) {
  return (
    <>
      {props.lines.map((line, i) => (
        <Field key={i} label={`Line ${i + 1}`} value={line} onChange={(v) => {
          const lines = [...props.lines]; lines[i] = v; onChange({ ...props, lines });
        }} icon={<Type size={10} />} />
      ))}
      <button onClick={() => onChange({ ...props, lines: [...props.lines, "New Line"] })} style={{
        width: "100%", padding: "6px", background: "#252525", border: "1px dashed #444",
        borderRadius: 6, color: "#888", cursor: "pointer", fontSize: 11,
      }}>+ Add Line</button>
      <SectionLabel>Colors</SectionLabel>
      <ColorField label="Accent Color" value={props.accentColor} onChange={(v) => onChange({ ...props, accentColor: v })} />
      <ColorField label="Background" value={props.bgColor} onChange={(v) => onChange({ ...props, bgColor: v })} />
    </>
  );
}

function SocialProperties({ props, onChange }: { props: SocialPostProps; onChange: (p: SocialPostProps) => void }) {
  return (
    <>
      <Field label="Top Text" value={props.topText} onChange={(v) => onChange({ ...props, topText: v })} icon={<Type size={10} />} />
      <Field label="Main Text" value={props.mainText} onChange={(v) => onChange({ ...props, mainText: v })} icon={<Type size={10} />} />
      <Field label="Bottom Text" value={props.bottomText} onChange={(v) => onChange({ ...props, bottomText: v })} multiline icon={<Type size={10} />} />
      <SectionLabel>Shapes & Particles</SectionLabel>
      <ShapeSelector label="Particle Shape" value={props.particleShape} onChange={(v) => onChange({ ...props, particleShape: v })} />
      <ShapeSelector label="Decoration Shape" value={props.decorShape} onChange={(v) => onChange({ ...props, decorShape: v })} />
      <ParticleCountField value={props.particleCount} onChange={(v) => onChange({ ...props, particleCount: v })} />
      <SectionLabel>Colors</SectionLabel>
      <ColorField label="Accent Color" value={props.accentColor} onChange={(v) => onChange({ ...props, accentColor: v })} />
    </>
  );
}

function LogoProperties({ props, onChange }: { props: LogoRevealProps; onChange: (p: LogoRevealProps) => void }) {
  return (
    <>
      <Field label="Logo Text" value={props.logoText} onChange={(v) => onChange({ ...props, logoText: v })} icon={<Sparkles size={10} />} />
      <Field label="Tagline" value={props.tagline} onChange={(v) => onChange({ ...props, tagline: v })} icon={<Type size={10} />} />
      <SectionLabel>Shapes & Particles</SectionLabel>
      <ShapeSelector label="Particle Shape" value={props.particleShape} onChange={(v) => onChange({ ...props, particleShape: v })} />
      <ShapeSelector label="Burst Shape" value={props.burstShape} onChange={(v) => onChange({ ...props, burstShape: v })} />
      <SectionLabel>Colors</SectionLabel>
      <ColorField label="Accent Color" value={props.accentColor} onChange={(v) => onChange({ ...props, accentColor: v })} />
      <ColorField label="Background" value={props.bgColor} onChange={(v) => onChange({ ...props, bgColor: v })} />
    </>
  );
}

// ─── SaaS Demo Properties ───

const BG_STYLES: { id: SaasDemoProps["bgStyle"]; label: string }[] = [
  { id: "dark", label: "Dark" },
  { id: "gradient", label: "Gradient" },
  { id: "mesh", label: "Mesh" },
];

function SaasDemoProperties({ props, onChange }: { props: SaasDemoProps; onChange: (p: SaasDemoProps) => void }) {
  const updateFeature = (idx: number, field: keyof DemoFeature, value: string) => {
    const features = [...props.features];
    features[idx] = { ...features[idx], [field]: value };
    onChange({ ...props, features });
  };
  const addFeature = () => {
    onChange({ ...props, features: [...props.features, { icon: "🔥", title: "New Feature", description: "Describe what it does", color: "#ffa533" }] });
  };
  const removeFeature = (idx: number) => {
    onChange({ ...props, features: props.features.filter((_, i) => i !== idx) });
  };
  const updateStat = (idx: number, field: keyof DemoStat, value: string) => {
    const stats = [...props.stats];
    stats[idx] = { ...stats[idx], [field]: value };
    onChange({ ...props, stats });
  };
  const addStat = () => {
    onChange({ ...props, stats: [...props.stats, { value: "99%", label: "New Stat", color: "#ffa533" }] });
  };
  const removeStat = (idx: number) => {
    onChange({ ...props, stats: props.stats.filter((_, i) => i !== idx) });
  };

  return (
    <>
      <SectionLabel>🎯 Branding</SectionLabel>
      <Field label="Product Name" value={props.productName} onChange={(v) => onChange({ ...props, productName: v })} icon={<Sparkles size={10} />} />
      <Field label="Logo URL" value={props.logoUrl} onChange={(v) => onChange({ ...props, logoUrl: v })} icon={<ImageIcon size={10} />} placeholder="Leave empty for auto-generated" />
      <Field label="Tagline" value={props.tagline} onChange={(v) => onChange({ ...props, tagline: v })} icon={<Type size={10} />} />

      <SectionLabel>🪝 Hook (Opening)</SectionLabel>
      <Field label="Hook Line" value={props.hookLine} onChange={(v) => onChange({ ...props, hookLine: v })} icon={<Type size={10} />} />
      <Field label="Hook Subline" value={props.hookSubline} onChange={(v) => onChange({ ...props, hookSubline: v })} multiline icon={<Type size={10} />} />

      <SectionLabel>😤 Problem</SectionLabel>
      <Field label="Problem Statement" value={props.problemLine} onChange={(v) => onChange({ ...props, problemLine: v })} icon={<Type size={10} />} />
      <Field label="Problem Details" value={props.problemDetails} onChange={(v) => onChange({ ...props, problemDetails: v })} multiline icon={<Type size={10} />} />

      <SectionLabel>✨ Features ({props.features.length})</SectionLabel>
      {props.features.map((f, i) => (
        <div key={i} style={{ padding: 8, background: "#1e1e1e", borderRadius: 6, marginBottom: 4, borderLeft: `3px solid ${f.color}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 4, marginBottom: 4 }}>
            <input value={f.icon} onChange={(e) => updateFeature(i, "icon", e.target.value)} style={{ ...inputStyle, width: 36, textAlign: "center", padding: "4px" }} />
            <input value={f.title} onChange={(e) => updateFeature(i, "title", e.target.value)} style={{ ...inputStyle, flex: 1, padding: "4px 8px" }} />
            <input type="color" value={f.color} onChange={(e) => updateFeature(i, "color", e.target.value)} style={{ width: 24, height: 24, border: "none", background: "none", cursor: "pointer", padding: 0 }} />
            <button onClick={() => removeFeature(i)} style={{ background: "none", border: "none", color: "#666", cursor: "pointer", fontSize: 14, padding: "0 4px" }}>×</button>
          </div>
          <textarea value={f.description} onChange={(e) => updateFeature(i, "description", e.target.value)} rows={2} style={{ ...inputStyle, resize: "vertical", padding: "4px 8px", fontSize: 11 }} />
        </div>
      ))}
      <button onClick={addFeature} style={{
        width: "100%", padding: "6px", background: "#252525", border: "1px dashed #444",
        borderRadius: 6, color: "#888", cursor: "pointer", fontSize: 11,
      }}>+ Add Feature</button>

      <SectionLabel>📊 Stats ({props.stats.length})</SectionLabel>
      {props.stats.map((s, i) => (
        <div key={i} style={{ display: "flex", gap: 4, marginBottom: 4, alignItems: "center" }}>
          <input value={s.value} onChange={(e) => updateStat(i, "value", e.target.value)} style={{ ...inputStyle, width: 60, textAlign: "center", fontWeight: 700 }} placeholder="100%" />
          <input value={s.label} onChange={(e) => updateStat(i, "label", e.target.value)} style={{ ...inputStyle, flex: 1 }} placeholder="Label" />
          <input type="color" value={s.color} onChange={(e) => updateStat(i, "color", e.target.value)} style={{ width: 24, height: 24, border: "none", background: "none", cursor: "pointer", padding: 0 }} />
          <button onClick={() => removeStat(i)} style={{ background: "none", border: "none", color: "#666", cursor: "pointer", fontSize: 14 }}>×</button>
        </div>
      ))}
      <button onClick={addStat} style={{
        width: "100%", padding: "6px", background: "#252525", border: "1px dashed #444",
        borderRadius: 6, color: "#888", cursor: "pointer", fontSize: 11,
      }}>+ Add Stat</button>

      <SectionLabel>📣 Call to Action</SectionLabel>
      <Field label="CTA Headline" value={props.ctaHeadline} onChange={(v) => onChange({ ...props, ctaHeadline: v })} multiline icon={<Type size={10} />} />
      <Field label="CTA Subline" value={props.ctaSubline} onChange={(v) => onChange({ ...props, ctaSubline: v })} icon={<Type size={10} />} />
      <Field label="Button Text" value={props.ctaButton} onChange={(v) => onChange({ ...props, ctaButton: v })} icon={<Type size={10} />} />
      <Field label="URL" value={props.ctaUrl} onChange={(v) => onChange({ ...props, ctaUrl: v })} icon={<Globe size={10} />} />

      <SectionLabel>🎨 Visual Style</SectionLabel>
      <div>
        <label style={labelStyle}>Background Style</label>
        <div style={{ display: "flex", gap: 4 }}>
          {BG_STYLES.map((bg) => (
            <button key={bg.id} onClick={() => onChange({ ...props, bgStyle: bg.id })} style={{
              flex: 1, padding: "5px 0", fontSize: 11,
              fontWeight: props.bgStyle === bg.id ? 700 : 400,
              background: props.bgStyle === bg.id ? "#ffa53322" : "#252525",
              border: props.bgStyle === bg.id ? "1px solid #ffa53366" : "1px solid #333",
              borderRadius: 4, color: props.bgStyle === bg.id ? "#ffa533" : "#888", cursor: "pointer",
            }}>{bg.label}</button>
          ))}
        </div>
      </div>
      <ShapeSelector label="Particle Shape" value={props.particleShape} onChange={(v) => onChange({ ...props, particleShape: v })} />
      <ShapeSelector label="Decoration Shape" value={props.decorShape} onChange={(v) => onChange({ ...props, decorShape: v })} />
      <ParticleCountField value={props.particleCount} onChange={(v) => onChange({ ...props, particleCount: v })} />
      <ColorField label="Accent Color" value={props.accentColor} onChange={(v) => onChange({ ...props, accentColor: v })} />
      <ColorField label="Secondary Color" value={props.secondaryColor} onChange={(v) => onChange({ ...props, secondaryColor: v })} />
    </>
  );
}
