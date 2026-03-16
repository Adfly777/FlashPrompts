import { useState } from "react";
import { useAgentManagerStore, type KnowledgeItem } from "../../stores/agentManagerStore";
import { Brain, Plus, Trash2, Tag, Search, BookOpen } from "lucide-react";

export function KnowledgePanel() {
  const knowledge = useAgentManagerStore((s) => s.knowledge);
  const addKnowledge = useAgentManagerStore((s) => s.addKnowledge);
  const removeKnowledge = useAgentManagerStore((s) => s.removeKnowledge);
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newSummary, setNewSummary] = useState("");
  const [newTags, setNewTags] = useState("");

  const filtered = knowledge.filter((k) =>
    search
      ? k.title.toLowerCase().includes(search.toLowerCase()) ||
        k.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()))
      : true
  );

  const handleAdd = () => {
    if (!newTitle.trim()) return;
    addKnowledge({
      title: newTitle,
      summary: newSummary,
      tags: newTags.split(",").map((t) => t.trim()).filter(Boolean),
      source: "manual",
    });
    setNewTitle("");
    setNewSummary("");
    setNewTags("");
    setShowAdd(false);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", background: "#1e1e1e" }}>
      {/* Header */}
      <div style={{ padding: "12px 16px", borderBottom: "1px solid #333" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Brain size={16} color="#c76dba" />
            <span style={{ fontSize: 14, fontWeight: 700, color: "#e0e0e0" }}>Knowledge Base</span>
            <span style={{ fontSize: 11, color: "#666" }}>{knowledge.length} items</span>
          </div>
          <button
            onClick={() => setShowAdd(true)}
            style={{
              background: "#c76dba", border: "none", borderRadius: 6,
              color: "#fff", cursor: "pointer", display: "flex",
              alignItems: "center", gap: 4, padding: "6px 10px", fontSize: 11, fontWeight: 600,
            }}
          >
            <Plus size={12} /> Add
          </button>
        </div>

        <div style={{ fontSize: 11, color: "#666", marginBottom: 10, lineHeight: 1.5 }}>
          Persistent memory that agents reference across sessions. Patterns, preferences, and solutions captured as you work.
        </div>

        {/* Search */}
        <div style={{ position: "relative" }}>
          <Search size={12} style={{ position: "absolute", left: 8, top: 8, color: "#555" }} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search knowledge..."
            style={{
              width: "100%", background: "#252526", border: "1px solid #333",
              borderRadius: 4, padding: "6px 10px 6px 26px", color: "#ccc",
              fontSize: 12, outline: "none",
            }}
          />
        </div>
      </div>

      {/* Add form */}
      {showAdd && (
        <div style={{ padding: 12, borderBottom: "1px solid #333", background: "#252526" }}>
          <input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Title..."
            autoFocus
            style={{
              width: "100%", background: "#1e1e1e", border: "1px solid #444",
              borderRadius: 4, padding: "6px 10px", color: "#ccc", fontSize: 12,
              outline: "none", marginBottom: 6,
            }}
          />
          <textarea
            value={newSummary}
            onChange={(e) => setNewSummary(e.target.value)}
            placeholder="Knowledge content..."
            rows={3}
            style={{
              width: "100%", background: "#1e1e1e", border: "1px solid #444",
              borderRadius: 4, padding: "6px 10px", color: "#ccc", fontSize: 12,
              outline: "none", resize: "none", marginBottom: 6,
            }}
          />
          <input
            value={newTags}
            onChange={(e) => setNewTags(e.target.value)}
            placeholder="Tags (comma separated)..."
            style={{
              width: "100%", background: "#1e1e1e", border: "1px solid #444",
              borderRadius: 4, padding: "6px 10px", color: "#ccc", fontSize: 12,
              outline: "none", marginBottom: 6,
            }}
          />
          <div style={{ display: "flex", gap: 6 }}>
            <button onClick={handleAdd} style={{
              flex: 1, background: "#c76dba", border: "none", borderRadius: 4,
              padding: "6px", color: "#fff", fontSize: 11, fontWeight: 600, cursor: "pointer",
            }}>Save</button>
            <button onClick={() => setShowAdd(false)} style={{
              flex: 1, background: "#333", border: "none", borderRadius: 4,
              padding: "6px", color: "#ccc", fontSize: 11, cursor: "pointer",
            }}>Cancel</button>
          </div>
        </div>
      )}

      {/* Knowledge items */}
      <div style={{ flex: 1, overflow: "auto", padding: 12 }}>
        {filtered.length === 0 ? (
          <div style={{
            display: "flex", flexDirection: "column", alignItems: "center",
            justifyContent: "center", height: "100%", color: "#555", gap: 8, padding: 24,
          }}>
            <BookOpen size={32} />
            <div style={{ fontSize: 13, fontWeight: 500 }}>No Knowledge Items</div>
            <div style={{ fontSize: 11, textAlign: "center", lineHeight: 1.5 }}>
              Add project patterns, coding conventions, or solutions. Agents will automatically reference this knowledge in future sessions.
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {filtered.map((item) => (
              <KnowledgeCard key={item.id} item={item} onDelete={() => removeKnowledge(item.id)} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function KnowledgeCard({ item, onDelete }: { item: KnowledgeItem; onDelete: () => void }) {
  const sourceColors: Record<string, string> = {
    manual: "#0078d4",
    agent: "#4ec94e",
    auto: "#e6a817",
  };

  return (
    <div style={{
      background: "#252526", border: "1px solid #333", borderRadius: 8, padding: 14,
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: "#e0e0e0", marginBottom: 4 }}>{item.title}</div>
          <div style={{ fontSize: 11, color: "#999", lineHeight: 1.5, marginBottom: 8 }}>{item.summary}</div>
        </div>
        <button
          onClick={onDelete}
          style={{ background: "transparent", border: "none", color: "#555", cursor: "pointer", padding: 2 }}
        >
          <Trash2 size={12} />
        </button>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
        <span style={{
          fontSize: 9, fontWeight: 600, color: sourceColors[item.source] ?? "#666",
          textTransform: "uppercase", letterSpacing: "0.5px",
        }}>
          {item.source}
        </span>
        {item.tags.map((tag) => (
          <span key={tag} style={{
            display: "inline-flex", alignItems: "center", gap: 2,
            fontSize: 10, color: "#aaa", background: "#1e1e1e",
            padding: "1px 6px", borderRadius: 3,
          }}>
            <Tag size={8} />
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
}
