import type { AgentEvent } from "../types/agent";

export class AgentClient {
  private ws: WebSocket | null = null;
  private eventHandler: ((event: AgentEvent) => void) | null = null;

  connect(port: number): Promise<void> {
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(`ws://127.0.0.1:${port}/ws`);
      this.ws.onopen = () => resolve();
      this.ws.onerror = () => reject(new Error("WebSocket connection failed"));
      this.ws.onclose = () => {
        this.ws = null;
      };
      this.ws.onmessage = (e) => {
        try {
          const event: AgentEvent = JSON.parse(e.data);
          this.eventHandler?.(event);
        } catch {
          // ignore malformed messages
        }
      };
    });
  }

  onEvent(handler: (event: AgentEvent) => void) {
    this.eventHandler = handler;
  }

  sendMessage(msg: {
    content: string;
    model: string;
    working_directory: string;
  }) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      throw new Error("Not connected to backend");
    }
    this.ws.send(
      JSON.stringify({ type: "chat_message", conversation_id: crypto.randomUUID(), ...msg }),
    );
  }

  disconnect() {
    this.ws?.close();
    this.ws = null;
  }

  get connected() {
    return this.ws?.readyState === WebSocket.OPEN;
  }
}

export const agentClient = new AgentClient();
