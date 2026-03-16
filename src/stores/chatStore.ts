import { create } from "zustand";
import type { ChatMessage, ToolCall } from "../types/agent";

interface ChatStore {
  messages: ChatMessage[];
  isStreaming: boolean;
  selectedModel: string;
  setModel: (model: string) => void;
  addUserMessage: (content: string) => void;
  startAssistantMessage: () => void;
  appendToken: (token: string) => void;
  addToolCall: (tool: string, args: Record<string, unknown>) => void;
  updateToolResult: (tool: string, result: string) => void;
  finishStream: () => void;
  setError: (message: string) => void;
}

let msgCounter = 0;
const genId = () => `msg-${Date.now()}-${++msgCounter}`;

export const useChatStore = create<ChatStore>((set) => ({
  messages: [],
  isStreaming: false,
  selectedModel: "anthropic/claude-sonnet-4",

  setModel: (model) => set({ selectedModel: model }),

  addUserMessage: (content) =>
    set((state) => ({
      messages: [
        ...state.messages,
        { id: genId(), role: "user", content, timestamp: Date.now() },
      ],
    })),

  startAssistantMessage: () =>
    set((state) => ({
      isStreaming: true,
      messages: [
        ...state.messages,
        { id: genId(), role: "assistant", content: "", toolCalls: [], timestamp: Date.now() },
      ],
    })),

  appendToken: (token) =>
    set((state) => {
      const msgs = [...state.messages];
      const last = msgs[msgs.length - 1];
      if (last?.role === "assistant") {
        msgs[msgs.length - 1] = { ...last, content: last.content + token };
      }
      return { messages: msgs };
    }),

  addToolCall: (tool, args) =>
    set((state) => {
      const msgs = [...state.messages];
      const last = msgs[msgs.length - 1];
      if (last?.role === "assistant") {
        const tc: ToolCall = { tool, args, status: "running" };
        msgs[msgs.length - 1] = {
          ...last,
          toolCalls: [...(last.toolCalls ?? []), tc],
        };
      }
      return { messages: msgs };
    }),

  updateToolResult: (tool, result) =>
    set((state) => {
      const msgs = [...state.messages];
      const last = msgs[msgs.length - 1];
      if (last?.role === "assistant" && last.toolCalls) {
        const calls = [...last.toolCalls];
        const idx = calls.findLastIndex((c: ToolCall) => c.tool === tool && c.status === "running");
        if (idx >= 0) {
          calls[idx] = { ...calls[idx], result, status: "done" };
          msgs[msgs.length - 1] = { ...last, toolCalls: calls };
        }
      }
      return { messages: msgs };
    }),

  finishStream: () => set({ isStreaming: false }),

  setError: (message) =>
    set((state) => {
      const msgs = [...state.messages];
      const last = msgs[msgs.length - 1];
      if (last?.role === "assistant") {
        msgs[msgs.length - 1] = { ...last, content: last.content + `\n\n**Error:** ${message}` };
      }
      return { messages: msgs, isStreaming: false };
    }),
}));
