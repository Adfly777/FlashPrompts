import { useState, useRef, useEffect } from "react";
import { Send } from "lucide-react";

interface Props {
  onSend: (message: string) => void;
  disabled: boolean;
}

export function ChatInput({ onSend, disabled }: Props) {
  const [input, setInput] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 150) + "px";
    }
  }, [input]);

  const handleSubmit = () => {
    const trimmed = input.trim();
    if (trimmed && !disabled) {
      onSend(trimmed);
      setInput("");
    }
  };

  return (
    <div style={{
      padding: "12px", borderTop: "1px solid #333",
      display: "flex", gap: 8, alignItems: "flex-end",
    }}>
      <textarea
        ref={textareaRef}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
          }
        }}
        placeholder="Ask the agent..."
        disabled={disabled}
        rows={1}
        style={{
          flex: 1, resize: "none", background: "#2a2a2a", border: "1px solid #444",
          borderRadius: 8, padding: "10px 12px", color: "#d4d4d4", fontSize: 13,
          fontFamily: "inherit", outline: "none", lineHeight: 1.4,
        }}
      />
      <button
        onClick={handleSubmit}
        disabled={disabled || !input.trim()}
        style={{
          background: disabled || !input.trim() ? "#333" : "#0078d4",
          border: "none", borderRadius: 8, padding: "10px 12px",
          cursor: disabled || !input.trim() ? "default" : "pointer",
          color: "#fff", display: "flex", alignItems: "center",
        }}
      >
        <Send size={16} />
      </button>
    </div>
  );
}
