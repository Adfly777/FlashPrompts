import { useEffect, useState, useCallback } from "react";
import { invoke } from "@tauri-apps/api/core";
import { useEditorStore } from "../../stores/editorStore";
import type { FileEntry } from "../../types/editor";
import { ChevronRight, ChevronDown, File, Folder, FolderOpen } from "lucide-react";

interface Props {
  rootPath: string;
}

export function FileTree({ rootPath }: Props) {
  const [entries, setEntries] = useState<FileEntry[]>([]);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const loadDir = useCallback(async (path: string) => {
    try {
      const result = await invoke<FileEntry[]>("list_directory", { path });
      return result;
    } catch {
      return [];
    }
  }, []);

  useEffect(() => {
    if (rootPath) {
      loadDir(rootPath).then(setEntries);
    }
  }, [rootPath, loadDir]);

  const toggleDir = async (entry: FileEntry) => {
    const next = new Set(expanded);
    if (next.has(entry.path)) {
      next.delete(entry.path);
    } else {
      next.add(entry.path);
      if (!entry.children) {
        const children = await loadDir(entry.path);
        setEntries((prev) => updateChildren(prev, entry.path, children));
      }
    }
    setExpanded(next);
  };

  const openFile = useEditorStore((s) => s.openFile);

  const handleFileClick = async (entry: FileEntry) => {
    try {
      const content = await invoke<string>("read_file", { path: entry.path });
      openFile(entry.path, entry.name, content);
    } catch (e) {
      console.error("Failed to read file:", e);
    }
  };

  return (
    <div style={{ padding: "8px 0", fontSize: 13, userSelect: "none", overflow: "auto", height: "100%" }}>
      <div style={{ padding: "4px 12px 8px", fontSize: 11, fontWeight: 600, textTransform: "uppercase", color: "#888", letterSpacing: "0.5px" }}>
        Explorer
      </div>
      {entries.map((e) => (
        <TreeNode
          key={e.path}
          entry={e}
          depth={0}
          expanded={expanded}
          onToggleDir={toggleDir}
          onFileClick={handleFileClick}
        />
      ))}
    </div>
  );
}

function updateChildren(entries: FileEntry[], parentPath: string, children: FileEntry[]): FileEntry[] {
  return entries.map((e) => {
    if (e.path === parentPath) return { ...e, children };
    if (e.children) return { ...e, children: updateChildren(e.children, parentPath, children) };
    return e;
  });
}

function TreeNode({
  entry,
  depth,
  expanded,
  onToggleDir,
  onFileClick,
}: {
  entry: FileEntry;
  depth: number;
  expanded: Set<string>;
  onToggleDir: (e: FileEntry) => void;
  onFileClick: (e: FileEntry) => void;
}) {
  const isExpanded = expanded.has(entry.path);
  const activeTab = useEditorStore((s) => s.activeTab);
  const isActive = activeTab === entry.path;

  return (
    <>
      <div
        onClick={() => (entry.is_dir ? onToggleDir(entry) : onFileClick(entry))}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 4,
          padding: "3px 8px",
          paddingLeft: 8 + depth * 16,
          cursor: "pointer",
          background: isActive ? "#37373d" : "transparent",
          color: "#ccc",
        }}
        onMouseEnter={(e) => { if (!isActive) (e.currentTarget.style.background = "#2a2d2e"); }}
        onMouseLeave={(e) => { if (!isActive) (e.currentTarget.style.background = "transparent"); }}
      >
        {entry.is_dir ? (
          isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />
        ) : (
          <span style={{ width: 14 }} />
        )}
        {entry.is_dir ? (
          isExpanded ? <FolderOpen size={14} color="#dcb67a" /> : <Folder size={14} color="#dcb67a" />
        ) : (
          <File size={14} color="#8b8b8b" />
        )}
        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {entry.name}
        </span>
      </div>
      {entry.is_dir && isExpanded && entry.children?.map((child) => (
        <TreeNode
          key={child.path}
          entry={child}
          depth={depth + 1}
          expanded={expanded}
          onToggleDir={onToggleDir}
          onFileClick={onFileClick}
        />
      ))}
    </>
  );
}
