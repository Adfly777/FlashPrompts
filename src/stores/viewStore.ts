import { create } from "zustand";

export type ViewId = "editor" | "missions" | "canvas" | "knowledge" | "studio";

interface ViewStore {
  activeView: ViewId;
  setActiveView: (view: ViewId) => void;
  activityBarCollapsed: boolean;
  toggleActivityBar: () => void;
}

export const useViewStore = create<ViewStore>((set) => ({
  activeView: "editor",
  setActiveView: (view) => set({ activeView: view }),
  activityBarCollapsed: false,
  toggleActivityBar: () => set((s) => ({ activityBarCollapsed: !s.activityBarCollapsed })),
}));
