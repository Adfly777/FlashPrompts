import { create } from "zustand";

export type AgentStatus = "idle" | "planning" | "running" | "blocked" | "done" | "error";

export interface AgentTask {
  id: string;
  title: string;
  description: string;
  status: AgentStatus;
  model: string;
  createdAt: number;
  updatedAt: number;
  artifacts: Artifact[];
  steps: AgentStep[];
  workspace?: string;
}

export interface AgentStep {
  id: string;
  label: string;
  status: "pending" | "running" | "done" | "error";
  detail?: string;
  timestamp: number;
}

export interface Artifact {
  id: string;
  type: "plan" | "screenshot" | "code" | "media" | "log" | "preview";
  title: string;
  content: string;
  timestamp: number;
  mimeType?: string;
}

export interface KnowledgeItem {
  id: string;
  title: string;
  summary: string;
  tags: string[];
  createdAt: number;
  source: string;
}

interface AgentManagerStore {
  tasks: AgentTask[];
  activeTaskId: string | null;
  knowledge: KnowledgeItem[];

  addTask: (title: string, description: string, model: string) => string;
  updateTaskStatus: (taskId: string, status: AgentStatus) => void;
  setActiveTask: (taskId: string | null) => void;
  addStep: (taskId: string, label: string) => void;
  updateStepStatus: (taskId: string, stepId: string, status: AgentStep["status"], detail?: string) => void;
  addArtifact: (taskId: string, artifact: Omit<Artifact, "id" | "timestamp">) => void;
  removeTask: (taskId: string) => void;

  addKnowledge: (item: Omit<KnowledgeItem, "id" | "createdAt">) => void;
  removeKnowledge: (id: string) => void;
}

let counter = 0;
const uid = () => `${Date.now()}-${++counter}`;

export const useAgentManagerStore = create<AgentManagerStore>((set) => ({
  tasks: [],
  activeTaskId: null,
  knowledge: [],

  addTask: (title, description, model) => {
    const id = uid();
    set((s) => ({
      tasks: [...s.tasks, {
        id, title, description, model, status: "idle",
        createdAt: Date.now(), updatedAt: Date.now(),
        artifacts: [], steps: [],
      }],
      activeTaskId: id,
    }));
    return id;
  },

  updateTaskStatus: (taskId, status) =>
    set((s) => ({
      tasks: s.tasks.map((t) =>
        t.id === taskId ? { ...t, status, updatedAt: Date.now() } : t
      ),
    })),

  setActiveTask: (taskId) => set({ activeTaskId: taskId }),

  addStep: (taskId, label) =>
    set((s) => ({
      tasks: s.tasks.map((t) =>
        t.id === taskId
          ? { ...t, steps: [...t.steps, { id: uid(), label, status: "pending", timestamp: Date.now() }], updatedAt: Date.now() }
          : t
      ),
    })),

  updateStepStatus: (taskId, stepId, status, detail) =>
    set((s) => ({
      tasks: s.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              steps: t.steps.map((st) =>
                st.id === stepId ? { ...st, status, detail } : st
              ),
              updatedAt: Date.now(),
            }
          : t
      ),
    })),

  addArtifact: (taskId, artifact) =>
    set((s) => ({
      tasks: s.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              artifacts: [...t.artifacts, { ...artifact, id: uid(), timestamp: Date.now() }],
              updatedAt: Date.now(),
            }
          : t
      ),
    })),

  removeTask: (taskId) =>
    set((s) => ({
      tasks: s.tasks.filter((t) => t.id !== taskId),
      activeTaskId: s.activeTaskId === taskId ? null : s.activeTaskId,
    })),

  addKnowledge: (item) =>
    set((s) => ({
      knowledge: [...s.knowledge, { ...item, id: uid(), createdAt: Date.now() }],
    })),

  removeKnowledge: (id) =>
    set((s) => ({
      knowledge: s.knowledge.filter((k) => k.id !== id),
    })),
}));
