import { useEffect, useRef, useCallback } from "react";
import { useChatStore } from "../../stores/chatStore";
import { useSettingsStore } from "../../stores/settingsStore";
import { agentClient } from "../../services/agentClient";
import { ChatMessage } from "./ChatMessage";
import { ChatInput } from "./ChatInput";
import { Settings, Zap } from "lucide-react";

export function ChatPanel() {
  const messages = useChatStore((s) => s.messages);
  const isStreaming = useChatStore((s) => s.isStreaming);
  const selectedModel = useChatStore((s) => s.selectedModel);
  const setModel = useChatStore((s) => s.setModel);
  const addUserMessage = useChatStore((s) => s.addUserMessage);
  const startAssistantMessage = useChatStore((s) => s.startAssistantMessage);
  const appendToken = useChatStore((s) => s.appendToken);
  const addToolCall = useChatStore((s) => s.addToolCall);
  const updateToolResult = useChatStore((s) => s.updateToolResult);
  const finishStream = useChatStore((s) => s.finishStream);
  const setError = useChatStore((s) => s.setError);
  const isConnected = useSettingsStore((s) => s.isConnected);
  const workingDirectory = useSettingsStore((s) => s.workingDirectory);
  const toggleSettings = useSettingsStore((s) => s.toggleSettings);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight);
  }, [messages]);

  // Set up event handler once
  useEffect(() => {
    agentClient.onEvent((event) => {
      switch (event.type) {
        case "token":
          appendToken(event.content);
          break;
        case "tool_call":
          addToolCall(event.tool, event.args);
          break;
        case "tool_result":
          updateToolResult(event.tool, event.result);
          break;
        case "done":
          finishStream();
          break;
        case "error":
          setError(event.message);
          break;
      }
    });
  }, [appendToken, addToolCall, updateToolResult, finishStream, setError]);

  const handleSend = useCallback((content: string) => {
    addUserMessage(content);
    startAssistantMessage();
    try {
      agentClient.sendMessage({
        content,
        model: selectedModel,
        working_directory: workingDirectory,
      });
    } catch {
      setError("Not connected to backend");
    }
  }, [addUserMessage, startAssistantMessage, selectedModel, workingDirectory, setError]);

  const models = [
    { id: "anthropic/claude-sonnet-4", label: "Claude Sonnet" },
    { id: "openai/gpt-4o", label: "GPT-4o" },
    { id: "gemini/gemini-2.0-flash", label: "Gemini Flash" },
    { id: "ollama/llama3.2", label: "Llama 3.2 (Local)" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", background: "#1e1e1e" }}>
      {/* Header */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "8px 12px", borderBottom: "1px solid #333", minHeight: 40,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Zap size={14} color="#0078d4" />
          <span style={{ fontSize: 13, fontWeight: 600 }}>Agent</span>
          <span style={{
            width: 8, height: 8, borderRadius: "50%",
            background: isConnected ? "#4ec94e" : "#c94e4e",
          }} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <select
            value={selectedModel}
            onChange={(e) => setModel(e.target.value)}
            style={{
              background: "#2a2a2a", border: "1px solid #444", borderRadius: 4,
              color: "#ccc", fontSize: 11, padding: "3px 6px", outline: "none",
            }}
          >
            {models.map((m) => (
              <option key={m.id} value={m.id}>{m.label}</option>
            ))}
          </select>
          <button
            onClick={toggleSettings}
            style={{
              background: "transparent", border: "none", cursor: "pointer",
              color: "#888", display: "flex", padding: 4,
            }}
          >
            <Settings size={14} />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} style={{ flex: 1, overflow: "auto" }}>
        {messages.length === 0 && (
          <div style={{
            display: "flex", flexDirection: "column", alignItems: "center",
            justifyContent: "center", height: "100%", color: "#555", gap: 8, padding: 24,
          }}>
            <Zap size={32} />
            <div style={{ fontSize: 14, fontWeight: 500 }}>Unimente Agent</div>
            <div style={{ fontSize: 12, textAlign: "center" }}>
              Ask me to read, write, or modify files. I can also run terminal commands.
            </div>
          </div>
        )}
        {messages.map((msg) => (
          <ChatMessage key={msg.id} message={msg} />
        ))}
        {isStreaming && (
          <div style={{ padding: "8px 16px", color: "#666", fontSize: 12 }}>
            Agent is thinking...
          </div>
        )}
      </div>

      {/* Input */}
      <ChatInput onSend={handleSend} disabled={isStreaming || !isConnected} />
    </div>
  );
}
