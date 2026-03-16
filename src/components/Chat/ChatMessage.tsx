import type { ChatMessage as ChatMessageType } from "../../types/agent";
import ReactMarkdown from "react-markdown";
import { Bot, User, Wrench } from "lucide-react";

interface Props {
  message: ChatMessageType;
}

export function ChatMessage({ message }: Props) {
  const isUser = message.role === "user";

  return (
    <div style={{ padding: "12px 16px", borderBottom: "1px solid #2a2a2a" }}>
      <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
        <div style={{
          width: 24, height: 24, borderRadius: 4, display: "flex",
          alignItems: "center", justifyContent: "center",
          background: isUser ? "#264f78" : "#2d5a27",
          flexShrink: 0, marginTop: 2,
        }}>
          {isUser ? <User size={14} /> : <Bot size={14} />}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 12, color: "#888", marginBottom: 4 }}>
            {isUser ? "You" : "Agent"}
          </div>
          <div style={{ fontSize: 13, lineHeight: 1.5 }} className="markdown-body">
            <ReactMarkdown>{message.content}</ReactMarkdown>
          </div>
          {message.toolCalls?.map((tc, i) => (
            <div key={i} style={{
              margin: "8px 0", padding: "8px 12px", background: "#1a1a2e",
              borderRadius: 6, border: "1px solid #333", fontSize: 12,
            }}>
              <div style={{ display: "flex", gap: 6, alignItems: "center", color: "#7eb8da", marginBottom: 4 }}>
                <Wrench size={12} />
                <span style={{ fontWeight: 600 }}>{tc.tool}</span>
                <span style={{
                  fontSize: 10, padding: "1px 6px", borderRadius: 8,
                  background: tc.status === "done" ? "#1a3a1a" : tc.status === "error" ? "#3a1a1a" : "#2a2a1a",
                  color: tc.status === "done" ? "#4ec94e" : tc.status === "error" ? "#c94e4e" : "#c9c94e",
                }}>
                  {tc.status}
                </span>
              </div>
              <pre style={{ color: "#999", whiteSpace: "pre-wrap", wordBreak: "break-all", margin: 0 }}>
                {JSON.stringify(tc.args, null, 2)}
              </pre>
              {tc.result && (
                <pre style={{
                  color: "#8b8", marginTop: 6, padding: "6px 0", borderTop: "1px solid #333",
                  whiteSpace: "pre-wrap", wordBreak: "break-all", maxHeight: 200, overflow: "auto",
                }}>
                  {tc.result.slice(0, 2000)}{tc.result.length > 2000 ? "..." : ""}
                </pre>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
