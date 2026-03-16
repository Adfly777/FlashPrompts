import { create } from "zustand";
import type { FileTab } from "../types/editor";

function getLanguage(path: string): string {
  const ext = path.split(".").pop()?.toLowerCase() ?? "";
  const map: Record<string, string> = {
    ts: "typescript", tsx: "typescript", js: "javascript", jsx: "javascript",
    py: "python", rs: "rust", json: "json", html: "html", css: "css",
    md: "markdown", yaml: "yaml", yml: "yaml", toml: "toml",
    sh: "shell", bash: "shell", txt: "plaintext",
  };
  return map[ext] ?? "plaintext";
}

interface EditorStore {
  tabs: FileTab[];
  activeTab: string | null;
  openFile: (path: string, name: string, content: string) => void;
  closeTab: (path: string) => void;
  setActiveTab: (path: string) => void;
  updateContent: (path: string, content: string) => void;
  markSaved: (path: string) => void;
}

export const useEditorStore = create<EditorStore>((set) => ({
  tabs: [],
  activeTab: null,

  openFile: (path, name, content) =>
    set((state) => {
      const existing = state.tabs.find((t) => t.path === path);
      if (existing) return { activeTab: path };
      return {
        tabs: [...state.tabs, { path, name, content, isDirty: false, language: getLanguage(path) }],
        activeTab: path,
      };
    }),

  closeTab: (path) =>
    set((state) => {
      const tabs = state.tabs.filter((t) => t.path !== path);
      const activeTab =
        state.activeTab === path
          ? tabs[tabs.length - 1]?.path ?? null
          : state.activeTab;
      return { tabs, activeTab };
    }),

  setActiveTab: (path) => set({ activeTab: path }),

  updateContent: (path, content) =>
    set((state) => ({
      tabs: state.tabs.map((t) =>
        t.path === path ? { ...t, content, isDirty: true } : t,
      ),
    })),

  markSaved: (path) =>
    set((state) => ({
      tabs: state.tabs.map((t) =>
        t.path === path ? { ...t, isDirty: false } : t,
      ),
    })),
}));
