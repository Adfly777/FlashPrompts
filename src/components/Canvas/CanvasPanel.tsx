import { useState } from "react";
import { useAgentManagerStore, type Artifact } from "../../stores/agentManagerStore";
import {
  Paintbrush, ImageIcon, Video, Code2, FileText, Layout, Grid3X3, List, Search,
} from "lucide-react";
import { GenerateMediaModal } from "./GenerateMediaModal";
import type { MediaType } from "../../services/mediaService";

type CanvasTab = "all" | "media" | "code" | "plans";

export function CanvasPanel() {
  const tasks = useAgentManagerStore((s) => s.tasks);
  const [activeTab, setActiveTab] = useState<CanvasTab>("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [generateOpen, setGenerateOpen] = useState(false);
  const [generateType, setGenerateType] = useState<MediaType>("image");
  const [search, setSearch] = useState("");

  // Collect all artifacts across tasks
  const allArtifacts: (Artifact & { taskTitle: string })[] = tasks.flatMap((t) =>
    t.artifacts.map((a) => ({ ...a, taskTitle: t.title }))
  );

  const filtered = allArtifacts
    .filter((a) => {
      if (activeTab === "media") return a.type === "media" || a.type === "screenshot";
      if (activeTab === "code") return a.type === "code" || a.type === "preview";
      if (activeTab === "plans") return a.type === "plan" || a.type === "log";
      return true;
    })
    .filter((a) =>
      search ? a.title.toLowerCase().includes(search.toLowerCase()) : true
    )
    .sort((a, b) => b.timestamp - a.timestamp);

  const tabs: { id: CanvasTab; label: string; icon: typeof ImageIcon }[] = [
    { id: "all", label: "All", icon: Layout },
    { id: "media", label: "Media", icon: ImageIcon },
    { id: "code", label: "Code", icon: Code2 },
    { id: "plans", label: "Plans", icon: FileText },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", background: "#1e1e1e" }}>
      {/* Header */}
      <div style={{ padding: "12px 16px", borderBottom: "1px solid #333" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Paintbrush size={16} color="#0078d4" />
            <span style={{ fontSize: 14, fontWeight: 700, color: "#e0e0e0" }}>Canvas</span>
            <span style={{ fontSize: 11, color: "#666" }}>{allArtifacts.length} artifacts</span>
          </div>
          <div style={{ display: "flex", gap: 4 }}>
            <button
              onClick={() => setViewMode("grid")}
              style={{
                background: viewMode === "grid" ? "#333" : "transparent",
                border: "none", borderRadius: 4, padding: 4, cursor: "pointer",
                color: viewMode === "grid" ? "#fff" : "#666",
              }}
            >
              <Grid3X3 size={14} />
            </button>
            <button
              onClick={() => setViewMode("list")}
              style={{
                background: viewMode === "list" ? "#333" : "transparent",
                border: "none", borderRadius: 4, padding: 4, cursor: "pointer",
                color: viewMode === "list" ? "#fff" : "#666",
              }}
            >
              <List size={14} />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 2 }}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: "flex", alignItems: "center", gap: 4,
                background: activeTab === tab.id ? "#333" : "transparent",
                border: "none", borderRadius: 4, padding: "4px 10px",
                color: activeTab === tab.id ? "#fff" : "#888",
                fontSize: 11, fontWeight: 500, cursor: "pointer",
              }}
            >
              <tab.icon size={12} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div style={{ position: "relative", marginTop: 8 }}>
          <Search size={12} style={{ position: "absolute", left: 8, top: 8, color: "#555" }} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search artifacts..."
            style={{
              width: "100%", background: "#252526", border: "1px solid #333",
              borderRadius: 4, padding: "6px 10px 6px 26px", color: "#ccc",
              fontSize: 12, outline: "none",
            }}
          />
        </div>
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflow: "auto", padding: 12 }}>
        {filtered.length === 0 ? (
          <div style={{
            display: "flex", flexDirection: "column", alignItems: "center",
            justifyContent: "center", height: "100%", color: "#555", gap: 8, padding: 24,
          }}>
            <Paintbrush size={32} />
            <div style={{ fontSize: 13, fontWeight: 500 }}>No Artifacts Yet</div>
            <div style={{ fontSize: 11, textAlign: "center", lineHeight: 1.5 }}>
              Agent-generated artifacts will appear here: plans, screenshots, generated images, code snippets, and previews.
            </div>
          </div>
        ) : viewMode === "grid" ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 10 }}>
            {filtered.map((a) => (
              <ArtifactCard key={a.id} artifact={a} />
            ))}
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {filtered.map((a) => (
              <ArtifactRow key={a.id} artifact={a} />
            ))}
          </div>
        )}
      </div>

      {/* Multi-modal quick actions */}
      <div style={{
        padding: "10px 16px", borderTop: "1px solid #333",
        display: "flex", gap: 8,
      }}>
        <QuickAction icon={ImageIcon} label="Generate Image" onClick={() => { setGenerateType("image"); setGenerateOpen(true); }} />
        <QuickAction icon={Video} label="Generate Video" onClick={() => { setGenerateType("video"); setGenerateOpen(true); }} />
        <QuickAction icon={Code2} label="Preview App" />
      </div>

      {/* Generate modal */}
      <GenerateMediaModal
        isOpen={generateOpen}
        onClose={() => setGenerateOpen(false)}
        initialType={generateType}
      />
    </div>
  );
}

function ArtifactCard({ artifact }: { artifact: Artifact & { taskTitle: string } }) {
  const typeColors: Record<string, string> = {
    plan: "#e6a817", screenshot: "#4ec94e", code: "#0078d4",
    media: "#c76dba", log: "#666", preview: "#4ec94e",
  };

  return (
    <div style={{
      background: "#252526", border: "1px solid #333", borderRadius: 8,
      padding: 14, cursor: "pointer", transition: "border-color 0.15s",
    }}>
      {/* Preview area */}
      <div style={{
        background: "#1a1a1a", borderRadius: 4, height: 100,
        display: "flex", alignItems: "center", justifyContent: "center",
        marginBottom: 10, fontSize: 24, color: "#333",
        border: "1px solid #2a2a2a",
      }}>
        {artifact.type === "media" || artifact.type === "screenshot" ? (
          <ImageIcon size={32} color="#444" />
        ) : artifact.type === "code" ? (
          <Code2 size={32} color="#444" />
        ) : (
          <FileText size={32} color="#444" />
        )}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
        <span style={{
          fontSize: 9, fontWeight: 600, color: typeColors[artifact.type] ?? "#666",
          textTransform: "uppercase", letterSpacing: "0.5px",
        }}>
          {artifact.type}
        </span>
      </div>
      <div style={{ fontSize: 12, fontWeight: 500, color: "#ccc", marginBottom: 2 }}>{artifact.title}</div>
      <div style={{ fontSize: 10, color: "#666" }}>from: {artifact.taskTitle}</div>
    </div>
  );
}

function ArtifactRow({ artifact }: { artifact: Artifact & { taskTitle: string } }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 12,
      background: "#252526", border: "1px solid #333", borderRadius: 6,
      padding: "8px 12px", cursor: "pointer",
    }}>
      <FileText size={14} color="#888" />
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 12, color: "#ccc" }}>{artifact.title}</div>
        <div style={{ fontSize: 10, color: "#666" }}>{artifact.taskTitle}</div>
      </div>
      <span style={{ fontSize: 10, color: "#555" }}>
        {new Date(artifact.timestamp).toLocaleTimeString()}
      </span>
    </div>
  );
}

function QuickAction({ icon: Icon, label, onClick }: { icon: typeof ImageIcon; label: string; onClick?: () => void }) {
  return (
    <button onClick={onClick} style={{
      flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
      background: "#252526", border: "1px solid #333", borderRadius: 6,
      padding: "8px 12px", color: "#aaa", fontSize: 11, cursor: "pointer",
      transition: "background 0.15s",
    }}>
      <Icon size={14} />
      {label}
    </button>
  );
}
