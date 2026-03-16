import { useEffect, useRef, useState } from "react";
import { Terminal as TermIcon } from "lucide-react";

export function TerminalPanel() {
  const termRef = useRef<HTMLDivElement>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight);
  }, [history]);

  const handleCommand = async (cmd: string) => {
    setHistory((prev) => [...prev, `$ ${cmd}`]);
    setInput("");

    try {
      // Use fetch to send command to Python backend
      const port = (window as unknown as Record<string, unknown>).__BACKEND_PORT__ as number | undefined;
      if (!port) {
        setHistory((prev) => [...prev, "Error: Backend not connected"]);
        return;
      }
      const res = await fetch(`http://127.0.0.1:${port}/run`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ command: cmd }),
      });
      const data = await res.json();
      if (data.stdout) setHistory((prev) => [...prev, data.stdout]);
      if (data.stderr) setHistory((prev) => [...prev, data.stderr]);
      if (data.exit_code !== 0) {
        setHistory((prev) => [...prev, `Process exited with code ${data.exit_code}`]);
      }
    } catch (e) {
      setHistory((prev) => [...prev, `Error: ${e}`]);
    }
  };

  return (
    <div ref={termRef} style={{
      height: "100%", background: "#0e0e0e", display: "flex", flexDirection: "column",
    }}>
      <div style={{
        display: "flex", alignItems: "center", gap: 6, padding: "6px 12px",
        borderBottom: "1px solid #333", fontSize: 12, color: "#888",
      }}>
        <TermIcon size={12} />
        <span>Terminal</span>
      </div>
      <div ref={scrollRef} style={{
        flex: 1, overflow: "auto", padding: "8px 12px", fontFamily: "'Cascadia Code', 'Fira Code', monospace",
        fontSize: 13, lineHeight: 1.5,
      }}>
        {history.map((line, i) => (
          <div key={i} style={{ color: line.startsWith("$") ? "#6a9fb5" : line.startsWith("Error") ? "#c94e4e" : "#ccc", whiteSpace: "pre-wrap" }}>
            {line}
          </div>
        ))}
      </div>
      <div style={{
        display: "flex", alignItems: "center", padding: "6px 12px", borderTop: "1px solid #222",
        fontFamily: "'Cascadia Code', 'Fira Code', monospace", fontSize: 13,
      }}>
        <span style={{ color: "#6a9fb5", marginRight: 8 }}>$</span>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && input.trim()) {
              handleCommand(input.trim());
            }
          }}
          style={{
            flex: 1, background: "transparent", border: "none", color: "#ccc",
            fontFamily: "inherit", fontSize: "inherit", outline: "none",
          }}
          placeholder="Enter command..."
        />
      </div>
    </div>
  );
}
