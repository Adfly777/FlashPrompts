import { useState } from "react";
import { useSettingsStore } from "../../stores/settingsStore";
import { useAgentManagerStore } from "../../stores/agentManagerStore";
import {
  generateMedia,
  getProvidersForType,
  type MediaType,
  type MediaProvider,
  type GenerationResult,
} from "../../services/mediaService";
import {
  X, ImageIcon, Video, Sparkles, ChevronDown, Wand2, Loader2,
  RectangleHorizontal, Square, RectangleVertical,
} from "lucide-react";

interface GenerateMediaModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialType?: MediaType;
}

const ASPECT_OPTIONS = [
  { value: "16:9", label: "Landscape", icon: RectangleHorizontal },
  { value: "1:1", label: "Square", icon: Square },
  { value: "9:16", label: "Portrait", icon: RectangleVertical },
];

const DURATION_OPTIONS = [
  { value: 5, label: "5s" },
  { value: 8, label: "8s" },
  { value: 10, label: "10s" },
  { value: 15, label: "15s" },
];

const STYLE_PRESETS = [
  { label: "Cinematic", prefix: "cinematic film still, " },
  { label: "Photorealistic", prefix: "photorealistic, ultra detailed, " },
  { label: "Anime", prefix: "anime style, vibrant colors, " },
  { label: "3D Render", prefix: "3D render, octane render, " },
  { label: "Watercolor", prefix: "watercolor painting, soft edges, " },
  { label: "Pixel Art", prefix: "pixel art, retro game style, " },
  { label: "Neon", prefix: "neon lights, cyberpunk, dark background, " },
  { label: "Minimal", prefix: "minimalist, clean, simple composition, " },
];

export function GenerateMediaModal({ isOpen, onClose, initialType = "image" }: GenerateMediaModalProps) {
  const apiKeys = useSettingsStore((s) => s.apiKeys);
  const addArtifact = useAgentManagerStore((s) => s.addArtifact);
  const tasks = useAgentManagerStore((s) => s.tasks);

  const [mediaType, setMediaType] = useState<MediaType>(initialType);
  const [prompt, setPrompt] = useState("");
  const [negativePrompt, setNegativePrompt] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [aspectRatio, setAspectRatio] = useState("16:9");
  const [duration, setDuration] = useState(5);
  const [selectedProvider, setSelectedProvider] = useState<MediaProvider>(
    initialType === "video" ? "kling" : "nano_banana"
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentResult, setCurrentResult] = useState<GenerationResult | null>(null);
  const [generatedUrl, setGeneratedUrl] = useState<string | null>(null);

  if (!isOpen) return null;

  const providers = getProvidersForType(mediaType);

  const handleTypeSwitch = (type: MediaType) => {
    setMediaType(type);
    setSelectedProvider(type === "video" ? "kling" : "nano_banana");
  };

  const applyStylePreset = (prefix: string) => {
    setPrompt((prev) => prefix + prev);
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    setGeneratedUrl(null);

    await generateMedia(
      {
        type: mediaType,
        provider: selectedProvider,
        prompt,
        negativePrompt,
        aspectRatio,
        duration,
      },
      apiKeys,
      (result) => {
        setCurrentResult(result);
        if (result.status === "done" && result.url) {
          setGeneratedUrl(result.url);
          setIsGenerating(false);
          // Auto-add to artifacts if there's an active task
          const activeTask = tasks[0];
          if (activeTask) {
            addArtifact(activeTask.id, {
              type: mediaType === "image" ? "media" : "media",
              title: prompt.slice(0, 50),
              content: result.url,
              mimeType: mediaType === "image" ? "image/png" : "video/mp4",
            });
          }
        }
        if (result.status === "error") {
          setIsGenerating(false);
        }
      }
    );
  };

  // Check if the user has the required API key
  const requiredKey = selectedProvider === "flux" ? "FLUX_API_KEY"
    : selectedProvider === "nano_banana" ? "NANO_BANANA_API_KEY"
    : selectedProvider === "kling" ? "KLING_API_KEY"
    : "GEMINI_API_KEY";
  const hasKey = !!apiKeys[requiredKey];

  return (
    <div
      style={{
        position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)",
        display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000,
        backdropFilter: "blur(4px)",
      }}
      onClick={onClose}
    >
      <div
        className="rainbow-border"
        style={{
          background: "#1e1e1e", borderRadius: 16, width: 580,
          maxHeight: "85vh", overflow: "auto",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{
          padding: "16px 20px", display: "flex", justifyContent: "space-between",
          alignItems: "center", borderBottom: "1px solid #333",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Sparkles size={18} color="#ffd93d" />
            <span style={{ fontSize: 16, fontWeight: 700, color: "#e0e0e0" }}>Generate</span>
          </div>
          <button onClick={onClose} style={{
            background: "transparent", border: "none", color: "#666", cursor: "pointer",
          }}>
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: 20 }}>
          {/* Type toggle */}
          <div style={{
            display: "flex", gap: 4, background: "#252526", borderRadius: 10, padding: 3, marginBottom: 16,
          }}>
            <TypeToggle
              active={mediaType === "image"}
              onClick={() => handleTypeSwitch("image")}
              icon={ImageIcon}
              label="Image"
            />
            <TypeToggle
              active={mediaType === "video"}
              onClick={() => handleTypeSwitch("video")}
              icon={Video}
              label="Video"
            />
          </div>

          {/* Prompt */}
          <div style={{ marginBottom: 12 }}>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={mediaType === "image"
                ? "Describe the image you want to create..."
                : "Describe the video scene you want to generate..."
              }
              rows={3}
              autoFocus
              style={{
                width: "100%", background: "#252526", border: "1px solid #444",
                borderRadius: 8, padding: "12px 14px", color: "#e0e0e0", fontSize: 13,
                outline: "none", resize: "none", lineHeight: 1.5,
                fontFamily: "inherit",
              }}
            />
          </div>

          {/* Style presets */}
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 11, color: "#666", marginBottom: 6 }}>Quick styles</div>
            <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
              {STYLE_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  onClick={() => applyStylePreset(preset.prefix)}
                  style={{
                    background: "#2a2a2a", border: "1px solid #3a3a3a", borderRadius: 20,
                    padding: "4px 10px", color: "#aaa", fontSize: 10, cursor: "pointer",
                    transition: "all 0.15s",
                  }}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Aspect ratio */}
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 11, color: "#666", marginBottom: 6 }}>Aspect ratio</div>
            <div style={{ display: "flex", gap: 6 }}>
              {ASPECT_OPTIONS.map((opt) => {
                const isActive = aspectRatio === opt.value;
                return (
                  <button
                    key={opt.value}
                    onClick={() => setAspectRatio(opt.value)}
                    style={{
                      flex: 1, display: "flex", alignItems: "center", justifyContent: "center",
                      gap: 6, padding: "8px 12px",
                      background: isActive ? "#0078d433" : "#252526",
                      border: isActive ? "1px solid #0078d4" : "1px solid #333",
                      borderRadius: 8, color: isActive ? "#6bd1ff" : "#888",
                      fontSize: 11, cursor: "pointer", transition: "all 0.15s",
                    }}
                  >
                    <opt.icon size={14} />
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Video duration (only for video) */}
          {mediaType === "video" && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 11, color: "#666", marginBottom: 6 }}>Duration</div>
              <div style={{ display: "flex", gap: 6 }}>
                {DURATION_OPTIONS.map((opt) => {
                  const isActive = duration === opt.value;
                  return (
                    <button
                      key={opt.value}
                      onClick={() => setDuration(opt.value)}
                      style={{
                        flex: 1, padding: "8px",
                        background: isActive ? "#0078d433" : "#252526",
                        border: isActive ? "1px solid #0078d4" : "1px solid #333",
                        borderRadius: 8, color: isActive ? "#6bd1ff" : "#888",
                        fontSize: 12, fontWeight: 600, cursor: "pointer",
                      }}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Provider selector */}
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 11, color: "#666", marginBottom: 6 }}>Model</div>
            <div style={{ display: "flex", gap: 6 }}>
              {providers.map((p) => {
                const isActive = selectedProvider === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => setSelectedProvider(p.id)}
                    style={{
                      flex: 1, padding: "8px 10px", textAlign: "left",
                      background: isActive ? "#0078d422" : "#252526",
                      border: isActive ? "1px solid #0078d4" : "1px solid #333",
                      borderRadius: 8, cursor: "pointer",
                    }}
                  >
                    <div style={{ fontSize: 12, fontWeight: 600, color: isActive ? "#6bd1ff" : "#ccc" }}>
                      {p.name}
                    </div>
                    <div style={{ fontSize: 9, color: "#666", marginTop: 2 }}>{p.description}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Advanced toggle */}
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            style={{
              display: "flex", alignItems: "center", gap: 4,
              background: "transparent", border: "none", color: "#666",
              fontSize: 11, cursor: "pointer", marginBottom: showAdvanced ? 8 : 16,
            }}
          >
            <ChevronDown
              size={12}
              style={{
                transform: showAdvanced ? "rotate(180deg)" : "rotate(0deg)",
                transition: "transform 0.2s",
              }}
            />
            Advanced options
          </button>

          {showAdvanced && (
            <div style={{ marginBottom: 16 }}>
              <textarea
                value={negativePrompt}
                onChange={(e) => setNegativePrompt(e.target.value)}
                placeholder="Negative prompt — what to avoid..."
                rows={2}
                style={{
                  width: "100%", background: "#252526", border: "1px solid #444",
                  borderRadius: 8, padding: "8px 12px", color: "#ccc", fontSize: 12,
                  outline: "none", resize: "none", fontFamily: "inherit",
                }}
              />
            </div>
          )}

          {/* Progress / Result */}
          {isGenerating && currentResult && (
            <div style={{
              background: "#252526", borderRadius: 8, padding: 14, marginBottom: 16,
              border: "1px solid #333",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <Loader2 size={14} color="#ffa533" style={{ animation: "spin 1s linear infinite" }} />
                <span style={{ fontSize: 12, color: "#ffa533", fontWeight: 500 }}>
                  {currentResult.status === "generating" ? "Generating..." : "Queued..."}
                </span>
                {currentResult.progress != null && (
                  <span style={{ fontSize: 10, color: "#666" }}>{currentResult.progress}%</span>
                )}
              </div>
              <div style={{
                height: 4, background: "#333", borderRadius: 2, overflow: "hidden",
              }}>
                <div
                  className="rainbow-glow-bg"
                  style={{
                    height: "100%",
                    width: `${currentResult.progress || 5}%`,
                    background: "linear-gradient(90deg, #ff6b6b, #ffa533, #ffd93d, #6bff6b, #6bd1ff, #a36bff)",
                    backgroundSize: "300% 100%",
                    transition: "width 0.5s ease",
                    borderRadius: 2,
                  }}
                />
              </div>
            </div>
          )}

          {currentResult?.status === "error" && (
            <div style={{
              background: "rgba(230,69,69,0.1)", border: "1px solid #e64545",
              borderRadius: 8, padding: 12, marginBottom: 16, fontSize: 12, color: "#ff8a8a",
            }}>
              {currentResult.error}
            </div>
          )}

          {generatedUrl && (
            <div style={{
              background: "#252526", borderRadius: 8, padding: 12, marginBottom: 16,
              border: "1px solid #4ec94e44",
            }}>
              <div style={{ fontSize: 11, color: "#4ec94e", fontWeight: 600, marginBottom: 8 }}>
                Generation complete!
              </div>
              {mediaType === "image" ? (
                <img
                  src={generatedUrl}
                  alt="Generated"
                  style={{ width: "100%", borderRadius: 6, maxHeight: 300, objectFit: "contain" }}
                />
              ) : (
                <video
                  src={generatedUrl}
                  controls
                  style={{ width: "100%", borderRadius: 6, maxHeight: 300 }}
                />
              )}
            </div>
          )}

          {/* API key warning */}
          {!hasKey && (
            <div style={{
              background: "rgba(255,165,51,0.1)", border: "1px solid #ffa53355",
              borderRadius: 8, padding: 10, marginBottom: 16, fontSize: 11, color: "#ffa533",
            }}>
              Missing API key for {selectedProvider}. Add it in Settings to generate.
            </div>
          )}

          {/* Generate button */}
          <button
            onClick={handleGenerate}
            disabled={isGenerating || !prompt.trim()}
            style={{
              width: "100%",
              background: isGenerating
                ? "#333"
                : "linear-gradient(135deg, #ff6b6b, #ffa533, #ffd93d, #6bff6b, #6bd1ff, #a36bff)",
              backgroundSize: "300% 300%",
              animation: isGenerating ? "none" : "rainbowGlow 4s ease infinite",
              border: "none", borderRadius: 10, padding: "14px",
              color: isGenerating ? "#666" : "#000", fontSize: 14, fontWeight: 700,
              cursor: isGenerating ? "default" : "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
              transition: "all 0.3s",
            }}
          >
            {isGenerating ? (
              <>
                <Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} />
                Generating...
              </>
            ) : (
              <>
                <Wand2 size={16} />
                Generate {mediaType === "image" ? "Image" : "Video"}
              </>
            )}
          </button>
        </div>

        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    </div>
  );
}

function TypeToggle({
  active, onClick, icon: Icon, label,
}: {
  active: boolean; onClick: () => void; icon: typeof ImageIcon; label: string;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        flex: 1, display: "flex", alignItems: "center", justifyContent: "center",
        gap: 6, padding: "8px", borderRadius: 8, border: "none",
        background: active ? "#0078d4" : "transparent",
        color: active ? "#fff" : "#888",
        fontSize: 12, fontWeight: 600, cursor: "pointer",
        transition: "all 0.2s",
      }}
    >
      <Icon size={14} />
      {label}
    </button>
  );
}
