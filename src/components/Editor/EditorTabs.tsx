import { useEditorStore } from "../../stores/editorStore";
import { invoke } from "@tauri-apps/api/core";
import { X } from "lucide-react";

export function EditorTabs() {
  const tabs = useEditorStore((s) => s.tabs);
  const activeTab = useEditorStore((s) => s.activeTab);
  const setActiveTab = useEditorStore((s) => s.setActiveTab);
  const closeTab = useEditorStore((s) => s.closeTab);
  const markSaved = useEditorStore((s) => s.markSaved);

  const handleSave = async () => {
    const tab = tabs.find((t) => t.path === activeTab);
    if (tab && tab.isDirty) {
      try {
        await invoke("write_file", { path: tab.path, content: tab.content });
        markSaved(tab.path);
      } catch (e) {
        console.error("Save failed:", e);
      }
    }
  };

  // Keyboard shortcut for save
  if (typeof window !== "undefined") {
    window.onkeydown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        handleSave();
      }
    };
  }

  if (tabs.length === 0) return null;

  return (
    <div style={{
      display: "flex",
      background: "#252526",
      borderBottom: "1px solid #1e1e1e",
      overflow: "auto",
      minHeight: 35,
    }}>
      {tabs.map((tab) => (
        <div
          key={tab.path}
          onClick={() => setActiveTab(tab.path)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "6px 12px",
            fontSize: 13,
            cursor: "pointer",
            background: activeTab === tab.path ? "#1e1e1e" : "transparent",
            color: activeTab === tab.path ? "#fff" : "#999",
            borderRight: "1px solid #1e1e1e",
            whiteSpace: "nowrap",
          }}
        >
          <span>{tab.isDirty ? "\u25CF " : ""}{tab.name}</span>
          <span
            onClick={(e) => { e.stopPropagation(); closeTab(tab.path); }}
            style={{ display: "flex", alignItems: "center", opacity: 0.5, borderRadius: 3, padding: 1 }}
            onMouseEnter={(e) => { e.currentTarget.style.opacity = "1"; e.currentTarget.style.background = "#3c3c3c"; }}
            onMouseLeave={(e) => { e.currentTarget.style.opacity = "0.5"; e.currentTarget.style.background = "transparent"; }}
          >
            <X size={12} />
          </span>
        </div>
      ))}
    </div>
  );
}
