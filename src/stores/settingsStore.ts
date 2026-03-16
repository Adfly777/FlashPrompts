import { create } from "zustand";

interface SettingsStore {
  backendPort: number | null;
  isConnected: boolean;
  workingDirectory: string;
  showSettings: boolean;
  apiKeys: Record<string, string>;
  setBackendPort: (port: number) => void;
  setConnected: (connected: boolean) => void;
  setWorkingDirectory: (dir: string) => void;
  toggleSettings: () => void;
  setApiKey: (provider: string, key: string) => void;
}

export const useSettingsStore = create<SettingsStore>((set) => ({
  backendPort: null,
  isConnected: false,
  workingDirectory: "",
  showSettings: false,
  apiKeys: {},

  setBackendPort: (port) => set({ backendPort: port }),
  setConnected: (connected) => set({ isConnected: connected }),
  setWorkingDirectory: (dir) => set({ workingDirectory: dir }),
  toggleSettings: () => set((s) => ({ showSettings: !s.showSettings })),
  setApiKey: (provider, key) =>
    set((s) => ({ apiKeys: { ...s.apiKeys, [provider]: key } })),
}));
