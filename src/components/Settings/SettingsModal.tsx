import { useState } from "react";
import { useSettingsStore } from "../../stores/settingsStore";
import { X, Key, FolderOpen, ImageIcon, Video } from "lucide-react";

export function SettingsModal() {
  const showSettings = useSettingsStore((s) => s.showSettings);
  const toggleSettings = useSettingsStore((s) => s.toggleSettings);
  const apiKeys = useSettingsStore((s) => s.apiKeys);
  const setApiKey = useSettingsStore((s) => s.setApiKey);
  const workingDirectory = useSettingsStore((s) => s.workingDirectory);
  const setWorkingDirectory = useSettingsStore((s) => s.setWorkingDirectory);

  const [localKeys, setLocalKeys] = useState<Record<string, string>>({ ...apiKeys });
  const [localDir, setLocalDir] = useState(workingDirectory);

  if (!showSettings) return null;

  const llmProviders = [
    { id: "OPENAI_API_KEY", label: "OpenAI API Key" },
    { id: "ANTHROPIC_API_KEY", label: "Anthropic API Key" },
    { id: "GEMINI_API_KEY", label: "Google Gemini API Key" },
  ];

  const mediaProviders = [
    { id: "NANO_BANANA_API_KEY", label: "Nano Banana API Key" },
    { id: "FLUX_API_KEY", label: "Flux / fal.ai API Key" },
    { id: "KLING_API_KEY", label: "Kling 3.0 API Key" },
  ];

  const allProviders = [...llmProviders, ...mediaProviders];

  const handleSave = () => {
    for (const p of allProviders) {
      if (localKeys[p.id]) setApiKey(p.id, localKeys[p.id]);
    }
    setWorkingDirectory(localDir);
    toggleSettings();
  };

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)",
      display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000,
    }} onClick={toggleSettings}>
      <div style={{
        background: "#252526", border: "1px solid #444", borderRadius: 8,
        width: 480, maxHeight: "80vh", overflow: "auto", padding: 24,
      }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h2 style={{ fontSize: 16, fontWeight: 600, margin: 0 }}>Settings</h2>
          <button onClick={toggleSettings} style={{
            background: "transparent", border: "none", color: "#888", cursor: "pointer",
          }}>
            <X size={18} />
          </button>
        </div>

        {/* Working Directory */}
        <div style={{ marginBottom: 20 }}>
          <label style={{ fontSize: 12, color: "#888", display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
            <FolderOpen size={12} /> Working Directory
          </label>
          <input
            value={localDir}
            onChange={(e) => setLocalDir(e.target.value)}
            placeholder="C:\path\to\your\project"
            style={{
              width: "100%", background: "#1e1e1e", border: "1px solid #444",
              borderRadius: 4, padding: "8px 12px", color: "#ccc", fontSize: 13, outline: "none",
            }}
          />
        </div>

        {/* LLM API Keys */}
        <div style={{ fontSize: 12, color: "#888", display: "flex", alignItems: "center", gap: 6, marginBottom: 12 }}>
          <Key size={12} /> LLM API Keys
        </div>
        {llmProviders.map((p) => (
          <div key={p.id} style={{ marginBottom: 12 }}>
            <label style={{ fontSize: 12, color: "#aaa", marginBottom: 4, display: "block" }}>{p.label}</label>
            <input
              type="password"
              value={localKeys[p.id] ?? ""}
              onChange={(e) => setLocalKeys({ ...localKeys, [p.id]: e.target.value })}
              placeholder={`Enter ${p.label}...`}
              style={{
                width: "100%", background: "#1e1e1e", border: "1px solid #444",
                borderRadius: 4, padding: "8px 12px", color: "#ccc", fontSize: 13, outline: "none",
              }}
            />
          </div>
        ))}

        {/* Media Generation Keys */}
        <div style={{ fontSize: 12, color: "#888", display: "flex", alignItems: "center", gap: 6, marginBottom: 12, marginTop: 16 }}>
          <ImageIcon size={12} /> Image &amp; <Video size={12} /> Video API Keys
        </div>
        {mediaProviders.map((p) => (
          <div key={p.id} style={{ marginBottom: 12 }}>
            <label style={{ fontSize: 12, color: "#aaa", marginBottom: 4, display: "block" }}>{p.label}</label>
            <input
              type="password"
              value={localKeys[p.id] ?? ""}
              onChange={(e) => setLocalKeys({ ...localKeys, [p.id]: e.target.value })}
              placeholder={`Enter ${p.label}...`}
              style={{
                width: "100%", background: "#1e1e1e", border: "1px solid #444",
                borderRadius: 4, padding: "8px 12px", color: "#ccc", fontSize: 13, outline: "none",
              }}
            />
          </div>
        ))}

        <div style={{ fontSize: 11, color: "#666", marginBottom: 16 }}>
          Keys are stored in memory. For production, they will be stored in your OS keychain.
        </div>

        <button onClick={handleSave} style={{
          width: "100%", background: "#0078d4", border: "none", borderRadius: 6,
          padding: "10px", color: "#fff", fontSize: 13, fontWeight: 500, cursor: "pointer",
        }}>
          Save Settings
        </button>
      </div>
    </div>
  );
}
