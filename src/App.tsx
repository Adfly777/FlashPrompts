import { useEffect } from "react";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import { FileTree } from "./components/FileTree/FileTree";
import { MonacoEditor } from "./components/Editor/MonacoEditor";
import { EditorTabs } from "./components/Editor/EditorTabs";
import { ChatPanel } from "./components/Chat/ChatPanel";
import { TerminalPanel } from "./components/Terminal/TerminalPanel";
import { SettingsModal } from "./components/Settings/SettingsModal";
import { ActivityBar } from "./components/ActivityBar/ActivityBar";
import { MissionControl } from "./components/MissionControl/MissionControl";
import { CanvasPanel } from "./components/Canvas/CanvasPanel";
import { KnowledgePanel } from "./components/Knowledge/KnowledgePanel";
import { StudioPanel } from "./components/Studio/StudioPanel";
import { useSettingsStore } from "./stores/settingsStore";
import { useViewStore } from "./stores/viewStore";
import { agentClient } from "./services/agentClient";
import { Wifi, WifiOff } from "lucide-react";
import { UniLogo } from "./components/Logo/UniLogo";
import { useChatStore } from "./stores/chatStore";
import { useAgentManagerStore } from "./stores/agentManagerStore";

function App() {
  const workingDirectory = useSettingsStore((s) => s.workingDirectory);
  const isConnected = useSettingsStore((s) => s.isConnected);
  const setConnected = useSettingsStore((s) => s.setConnected);
  const backendPort = useSettingsStore((s) => s.backendPort);
  const setBackendPort = useSettingsStore((s) => s.setBackendPort);
  const setWorkingDirectory = useSettingsStore((s) => s.setWorkingDirectory);
  const activeView = useViewStore((s) => s.activeView);
  const isStreaming = useChatStore((s) => s.isStreaming);
  const hasRunningTasks = useAgentManagerStore(
    (s) => s.tasks.some((t) => t.status === "running" || t.status === "planning")
  );
  const isLoading = isStreaming || hasRunningTasks;

  // Auto-connect to backend
  useEffect(() => {
    const connect = async () => {
      const port = backendPort ?? 8765;
      try {
        await agentClient.connect(port);
        setBackendPort(port);
        setConnected(true);
        (window as unknown as Record<string, unknown>).__BACKEND_PORT__ = port;
      } catch {
        setConnected(false);
        setTimeout(connect, 3000);
      }
    };
    connect();
    return () => agentClient.disconnect();
  }, [backendPort, setBackendPort, setConnected]);

  // Set default working directory
  useEffect(() => {
    if (!workingDirectory) {
      setWorkingDirectory("C:\\Users\\tonys\\OneDrive\\Apps\\Unimente_Ide");
    }
  }, [workingDirectory, setWorkingDirectory]);

  return (
    <div
      className="rainbow-glow-bg"
      style={{ height: "100vh", display: "flex", flexDirection: "column", background: "#1e1e1e", color: "#ccc" }}
    >
      {/* Title bar with rainbow border */}
      <div
        className="rainbow-border"
        style={{
          height: 40,
          background: "#181818",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 16px",
          fontSize: 12,
          color: "#999",
          borderRadius: 0,
          // @ts-expect-error Tauri-specific CSS property
          WebkitAppRegion: "drag",
          flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <UniLogo size={22} isLoading={isLoading} />
          <span style={{ fontWeight: 700, color: "#e0e0e0", fontSize: 14, letterSpacing: "-0.3px" }}>Unimente</span>
          <span style={{ color: "#333" }}>|</span>
          <span style={{ fontSize: 11, color: "#555" }}>{workingDirectory || "No project open"}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {isLoading && (
            <span style={{
              fontSize: 10, color: "#ffa533", display: "flex", alignItems: "center", gap: 4,
              background: "rgba(255,165,51,0.1)", padding: "2px 8px", borderRadius: 10,
            }}>
              <span className="plan-step-active" style={{ width: 6, height: 6, borderRadius: "50%", background: "#ffa533" }} />
              Working...
            </span>
          )}
          {isConnected ? (
            <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10, color: "#4ec94e" }}>
              <Wifi size={10} /> Connected
            </span>
          ) : (
            <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10, color: "#e64545" }}>
              <WifiOff size={10} /> Disconnected
            </span>
          )}
        </div>
      </div>

      {/* Main content: Activity Bar + Content */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
        {/* Activity Bar */}
        <ActivityBar />

        {/* Dynamic content based on active view */}
        <div style={{ flex: 1, overflow: "hidden" }}>
          {activeView === "editor" && <EditorView workingDirectory={workingDirectory} />}
          {activeView === "missions" && <MissionControl />}
          {activeView === "canvas" && <CanvasPanel />}
          {activeView === "knowledge" && <KnowledgePanel />}
          {activeView === "studio" && <StudioPanel />}
        </div>
      </div>

      {/* Settings Modal */}
      <SettingsModal />
    </div>
  );
}

/** The classic IDE layout: file tree + editor + terminal + chat */
function EditorView({ workingDirectory }: { workingDirectory: string }) {
  return (
    <PanelGroup direction="horizontal">
      {/* Sidebar - File Tree */}
      <Panel defaultSize={18} minSize={12} maxSize={30}>
        <div style={{ height: "100%", background: "#252526", borderRight: "1px solid #1e1e1e" }}>
          <FileTree rootPath={workingDirectory} />
        </div>
      </Panel>

      <PanelResizeHandle style={{ width: 3, background: "#1e1e1e", cursor: "col-resize" }} />

      {/* Center - Editor + Terminal */}
      <Panel defaultSize={52} minSize={30}>
        <PanelGroup direction="vertical">
          {/* Editor */}
          <Panel defaultSize={70} minSize={30}>
            <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
              <EditorTabs />
              <div style={{ flex: 1 }}>
                <MonacoEditor />
              </div>
            </div>
          </Panel>

          <PanelResizeHandle style={{ height: 3, background: "#1e1e1e", cursor: "row-resize" }} />

          {/* Terminal */}
          <Panel defaultSize={30} minSize={15}>
            <TerminalPanel />
          </Panel>
        </PanelGroup>
      </Panel>

      <PanelResizeHandle style={{ width: 3, background: "#1e1e1e", cursor: "col-resize" }} />

      {/* Right - Chat Panel */}
      <Panel defaultSize={30} minSize={20} maxSize={50}>
        <ChatPanel />
      </Panel>
    </PanelGroup>
  );
}

export default App;
