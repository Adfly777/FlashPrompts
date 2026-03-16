import Editor from "@monaco-editor/react";
import { useEditorStore } from "../../stores/editorStore";

export function MonacoEditor() {
  const tabs = useEditorStore((s) => s.tabs);
  const activeTab = useEditorStore((s) => s.activeTab);
  const updateContent = useEditorStore((s) => s.updateContent);

  const currentTab = tabs.find((t) => t.path === activeTab);

  if (!currentTab) {
    return (
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        height: "100%",
        color: "#666",
        fontSize: 14,
      }}>
        Open a file to start editing
      </div>
    );
  }

  return (
    <Editor
      key={currentTab.path}
      height="100%"
      language={currentTab.language}
      value={currentTab.content}
      theme="vs-dark"
      onChange={(value) => {
        if (value !== undefined) {
          updateContent(currentTab.path, value);
        }
      }}
      options={{
        fontSize: 14,
        minimap: { enabled: true },
        wordWrap: "on",
        scrollBeyondLastLine: false,
        automaticLayout: true,
        tabSize: 2,
        renderWhitespace: "selection",
        smoothScrolling: true,
        cursorBlinking: "smooth",
        cursorSmoothCaretAnimation: "on",
        padding: { top: 8 },
      }}
    />
  );
}
