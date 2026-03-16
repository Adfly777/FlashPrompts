import { useAgentManagerStore, type AgentTask, type AgentStatus } from "../../stores/agentManagerStore";
import {
  Plus, Play, Pause, CheckCircle2, AlertCircle, Clock, Trash2, ChevronRight,
  FileText, ImageIcon, Code2, Monitor, Radar,
} from "lucide-react";
import { useState } from "react";
import { PlanWorkflow } from "./PlanWorkflow";

const statusConfig: Record<AgentStatus, { color: string; label: string; icon: typeof Play }> = {
  idle: { color: "#666", label: "Idle", icon: Clock },
  planning: { color: "#e6a817", label: "Planning", icon: Clock },
  running: { color: "#0078d4", label: "Running", icon: Play },
  blocked: { color: "#e64545", label: "Blocked", icon: Pause },
  done: { color: "#4ec94e", label: "Done", icon: CheckCircle2 },
  error: { color: "#e64545", label: "Error", icon: AlertCircle },
};

const artifactIcon = (type: string) => {
  switch (type) {
    case "plan": return FileText;
    case "screenshot": case "media": return ImageIcon;
    case "code": return Code2;
    case "preview": return Monitor;
    default: return FileText;
  }
};

function TaskCard({ task, isActive, onClick }: { task: AgentTask; isActive: boolean; onClick: () => void }) {
  const removeTask = useAgentManagerStore((s) => s.removeTask);
  const cfg = statusConfig[task.status];
  const StatusIcon = cfg.icon;

  return (
    <div
      onClick={onClick}
      style={{
        background: isActive ? "#2a2d3a" : "#1e1e1e",
        border: isActive ? "1px solid #0078d4" : "1px solid #333",
        borderRadius: 8,
        padding: 14,
        cursor: "pointer",
        transition: "all 0.15s",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: "#e0e0e0", marginBottom: 4 }}>{task.title}</div>
          <div style={{ fontSize: 11, color: "#888", lineHeight: 1.4 }}>{task.description}</div>
        </div>
        <button
          onClick={(e) => { e.stopPropagation(); removeTask(task.id); }}
          style={{ background: "transparent", border: "none", color: "#555", cursor: "pointer", padding: 2 }}
        >
          <Trash2 size={12} />
        </button>
      </div>

      {/* Status + Model */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
        <span style={{
          display: "inline-flex", alignItems: "center", gap: 4,
          fontSize: 10, fontWeight: 600, color: cfg.color,
          background: `${cfg.color}18`, padding: "2px 8px", borderRadius: 10,
        }}>
          <StatusIcon size={10} />
          {cfg.label}
        </span>
        <span style={{ fontSize: 10, color: "#666" }}>{task.model}</span>
      </div>

      {/* Steps progress */}
      {task.steps.length > 0 && (
        <div style={{ marginBottom: 6 }}>
          <div style={{ display: "flex", gap: 2, height: 3, borderRadius: 2, overflow: "hidden" }}>
            {task.steps.map((step) => (
              <div
                key={step.id}
                style={{
                  flex: 1,
                  background:
                    step.status === "done" ? "#4ec94e" :
                    step.status === "running" ? "#0078d4" :
                    step.status === "error" ? "#e64545" : "#333",
                  transition: "background 0.3s",
                }}
              />
            ))}
          </div>
          <div style={{ fontSize: 10, color: "#666", marginTop: 4 }}>
            {task.steps.filter((s) => s.status === "done").length}/{task.steps.length} steps
          </div>
        </div>
      )}

      {/* Artifacts */}
      {task.artifacts.length > 0 && (
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
          {task.artifacts.map((a) => {
            const AIcon = artifactIcon(a.type);
            return (
              <span
                key={a.id}
                style={{
                  display: "inline-flex", alignItems: "center", gap: 3,
                  fontSize: 10, color: "#aaa", background: "#2a2a2a",
                  padding: "2px 6px", borderRadius: 4, border: "1px solid #333",
                }}
              >
                <AIcon size={10} />
                {a.title}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function MissionControl() {
  const tasks = useAgentManagerStore((s) => s.tasks);
  const activeTaskId = useAgentManagerStore((s) => s.activeTaskId);
  const setActiveTask = useAgentManagerStore((s) => s.setActiveTask);
  const addTask = useAgentManagerStore((s) => s.addTask);
  const addStep = useAgentManagerStore((s) => s.addStep);
  const updateStepStatus = useAgentManagerStore((s) => s.updateStepStatus);
  const updateTaskStatus = useAgentManagerStore((s) => s.updateTaskStatus);
  const addArtifact = useAgentManagerStore((s) => s.addArtifact);
  const [showNewTask, setShowNewTask] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");

  const activeTask = tasks.find((t) => t.id === activeTaskId);

  const handleCreate = () => {
    if (!newTitle.trim()) return;
    addTask(newTitle, newDesc, "anthropic/claude-sonnet-4");
    setNewTitle("");
    setNewDesc("");
    setShowNewTask(false);
  };

  // Demo: create a task with animated plan steps to show off the colorful workflow
  const runDemo = () => {
    const taskId = addTask(
      "Build auth system",
      "Implement OAuth2 login with Google and GitHub providers",
      "anthropic/claude-sonnet-4"
    );
    updateTaskStatus(taskId, "planning");

    const stepLabels = [
      "Analyze existing auth patterns",
      "Install OAuth2 dependencies",
      "Create auth middleware",
      "Build login/callback routes",
      "Add session management",
      "Write integration tests",
      "Update documentation",
    ];

    // Add all steps
    stepLabels.forEach((label) => addStep(taskId, label));

    // Animate through them
    const state = useAgentManagerStore.getState();
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task) return;

    updateTaskStatus(taskId, "running");

    task.steps.forEach((step, i) => {
      // Start step
      setTimeout(() => {
        updateStepStatus(taskId, step.id, "running", "Processing...");
      }, i * 2000 + 500);

      // Complete step
      setTimeout(() => {
        updateStepStatus(taskId, step.id, "done", "Completed successfully");
      }, (i + 1) * 2000);
    });

    // Finish task and add artifacts
    setTimeout(() => {
      updateTaskStatus(taskId, "done");
      addArtifact(taskId, { type: "plan", title: "Implementation Plan", content: "OAuth2 integration with Google and GitHub SSO providers..." });
      addArtifact(taskId, { type: "code", title: "auth.middleware.ts", content: "export function authMiddleware(req, res, next) { ... }" });
      addArtifact(taskId, { type: "screenshot", title: "Login Page Preview", content: "Screenshot of the completed login page" });
    }, stepLabels.length * 2000 + 1000);
  };

  const runningCount = tasks.filter((t) => t.status === "running" || t.status === "planning").length;
  const doneCount = tasks.filter((t) => t.status === "done").length;

  return (
    <div style={{ display: "flex", height: "100%", background: "#1e1e1e" }}>
      {/* Left: Task list */}
      <div style={{ width: 320, borderRight: "1px solid #333", display: "flex", flexDirection: "column" }}>
        {/* Header */}
        <div style={{
          padding: "12px 16px", borderBottom: "1px solid #333",
          display: "flex", justifyContent: "space-between", alignItems: "center",
        }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#e0e0e0" }}>Mission Control</div>
            <div style={{ fontSize: 11, color: "#666", marginTop: 2 }}>
              {runningCount} active &middot; {doneCount} complete
            </div>
          </div>
          <button
            onClick={() => setShowNewTask(true)}
            style={{
              background: "#0078d4", border: "none", borderRadius: 6,
              color: "#fff", cursor: "pointer", display: "flex",
              alignItems: "center", gap: 4, padding: "6px 10px", fontSize: 11, fontWeight: 600,
            }}
          >
            <Plus size={12} /> New Task
          </button>
        </div>

        {/* New task form */}
        {showNewTask && (
          <div style={{ padding: 12, borderBottom: "1px solid #333", background: "#252526" }}>
            <input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Task title..."
              autoFocus
              style={{
                width: "100%", background: "#1e1e1e", border: "1px solid #444",
                borderRadius: 4, padding: "6px 10px", color: "#ccc", fontSize: 12,
                outline: "none", marginBottom: 6,
              }}
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
            />
            <textarea
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Describe what the agent should do..."
              rows={2}
              style={{
                width: "100%", background: "#1e1e1e", border: "1px solid #444",
                borderRadius: 4, padding: "6px 10px", color: "#ccc", fontSize: 12,
                outline: "none", resize: "none", marginBottom: 6,
              }}
            />
            <div style={{ display: "flex", gap: 6 }}>
              <button
                onClick={handleCreate}
                style={{
                  flex: 1, background: "#0078d4", border: "none", borderRadius: 4,
                  padding: "6px", color: "#fff", fontSize: 11, fontWeight: 600, cursor: "pointer",
                }}
              >
                Create
              </button>
              <button
                onClick={() => setShowNewTask(false)}
                style={{
                  flex: 1, background: "#333", border: "none", borderRadius: 4,
                  padding: "6px", color: "#ccc", fontSize: 11, cursor: "pointer",
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Task list */}
        <div style={{ flex: 1, overflow: "auto", padding: 8, display: "flex", flexDirection: "column", gap: 6 }}>
          {tasks.length === 0 && (
            <div style={{
              display: "flex", flexDirection: "column", alignItems: "center",
              justifyContent: "center", height: "100%", color: "#555", gap: 8, padding: 24,
            }}>
              <Radar size={32} />
              <div style={{ fontSize: 13, fontWeight: 500 }}>No Active Missions</div>
              <div style={{ fontSize: 11, textAlign: "center", lineHeight: 1.5 }}>
                Create a new task to dispatch an agent. Agents can plan, code, test, and self-correct autonomously.
              </div>
              <button
                onClick={runDemo}
                style={{
                  marginTop: 8, background: "linear-gradient(135deg, #ff6b6b, #ffa533, #ffd93d, #6bff6b, #6bd1ff, #a36bff)",
                  border: "none", borderRadius: 8, padding: "8px 16px",
                  color: "#000", fontSize: 11, fontWeight: 700, cursor: "pointer",
                  backgroundSize: "300% 300%", animation: "rainbowGlow 4s ease infinite",
                }}
              >
                Run Demo
              </button>
            </div>
          )}
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              isActive={task.id === activeTaskId}
              onClick={() => setActiveTask(task.id)}
            />
          ))}
        </div>
      </div>

      {/* Right: Active task detail */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        {activeTask ? (
          <>
            <div style={{ padding: "16px 20px", borderBottom: "1px solid #333" }}>
              <div style={{ fontSize: 16, fontWeight: 700, color: "#e0e0e0" }}>{activeTask.title}</div>
              <div style={{ fontSize: 12, color: "#888", marginTop: 4 }}>{activeTask.description}</div>
            </div>

            {/* Steps timeline — colorful plan workflow */}
            <div style={{ flex: 1, overflow: "auto", padding: 20 }}>
              {activeTask.steps.length > 0 ? (
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "#888", marginBottom: 12, letterSpacing: "0.5px" }}>EXECUTION PLAN</div>
                  <PlanWorkflow steps={activeTask.steps} />
                </div>
              ) : (
                <div style={{
                  display: "flex", flexDirection: "column", alignItems: "center",
                  justifyContent: "center", height: "100%", color: "#444", gap: 8,
                }}>
                  <ChevronRight size={32} />
                  <div style={{ fontSize: 12 }}>Agent is waiting to start...</div>
                </div>
              )}

              {/* Artifacts gallery */}
              {activeTask.artifacts.length > 0 && (
                <div style={{ marginTop: 24 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "#888", marginBottom: 8 }}>ARTIFACTS</div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 10 }}>
                    {activeTask.artifacts.map((a) => {
                      const AIcon = artifactIcon(a.type);
                      return (
                        <div
                          key={a.id}
                          style={{
                            background: "#252526", border: "1px solid #333", borderRadius: 6,
                            padding: 12, cursor: "pointer",
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                            <AIcon size={14} color="#0078d4" />
                            <span style={{ fontSize: 12, fontWeight: 500, color: "#ccc" }}>{a.title}</span>
                          </div>
                          <div style={{ fontSize: 11, color: "#666", lineHeight: 1.4 }}>
                            {a.content.slice(0, 120)}{a.content.length > 120 ? "..." : ""}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          <div style={{
            display: "flex", flexDirection: "column", alignItems: "center",
            justifyContent: "center", height: "100%", color: "#444", gap: 8,
          }}>
            <Radar size={48} />
            <div style={{ fontSize: 14, fontWeight: 500 }}>Select a mission</div>
            <div style={{ fontSize: 12, color: "#555" }}>or create a new one to get started</div>
          </div>
        )}
      </div>
    </div>
  );
}
