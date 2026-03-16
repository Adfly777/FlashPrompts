import { useViewStore, type ViewId } from "../../stores/viewStore";
import { useAgentManagerStore } from "../../stores/agentManagerStore";
import { useSettingsStore } from "../../stores/settingsStore";
import {
  Code2, Radar, Paintbrush, Brain, Film, Settings, Puzzle,
} from "lucide-react";

interface NavItem {
  id: ViewId;
  icon: typeof Code2;
  label: string;
  badge?: number;
}

export function ActivityBar() {
  const activeView = useViewStore((s) => s.activeView);
  const setActiveView = useViewStore((s) => s.setActiveView);
  const toggleSettings = useSettingsStore((s) => s.toggleSettings);
  const runningTasks = useAgentManagerStore(
    (s) => s.tasks.filter((t) => t.status === "running" || t.status === "planning").length
  );

  const topItems: NavItem[] = [
    { id: "editor", icon: Code2, label: "Editor" },
    { id: "missions", icon: Radar, label: "Mission Control", badge: runningTasks || undefined },
    { id: "canvas", icon: Paintbrush, label: "Canvas" },
    { id: "knowledge", icon: Brain, label: "Knowledge" },
    { id: "studio", icon: Film, label: "Video Studio" },
  ];

  const btnStyle = (isActive: boolean): React.CSSProperties => ({
    width: 44,
    height: 44,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "transparent",
    border: "none",
    cursor: "pointer",
    color: isActive ? "#fff" : "#666",
    borderLeft: isActive ? "2px solid #0078d4" : "2px solid transparent",
    position: "relative",
    transition: "color 0.15s",
  });

  return (
    <div
      style={{
        width: 48,
        height: "100%",
        background: "#181818",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        borderRight: "1px solid #252526",
        flexShrink: 0,
      }}
    >
      {/* Top nav */}
      <div style={{ display: "flex", flexDirection: "column", gap: 2, paddingTop: 4 }}>
        {topItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveView(item.id)}
            style={btnStyle(activeView === item.id)}
            title={item.label}
          >
            <item.icon size={20} />
            {item.badge != null && item.badge > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: 6,
                  right: 6,
                  width: 16,
                  height: 16,
                  borderRadius: "50%",
                  background: "#0078d4",
                  color: "#fff",
                  fontSize: 9,
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {item.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Bottom actions */}
      <div style={{ display: "flex", flexDirection: "column", gap: 2, paddingBottom: 8 }}>
        <button style={btnStyle(false)} title="MCP Plugins" onClick={() => { setActiveView("editor"); toggleSettings(); }}>
          <Puzzle size={20} />
        </button>
        <button style={btnStyle(false)} title="Settings" onClick={toggleSettings}>
          <Settings size={20} />
        </button>
      </div>
    </div>
  );
}
