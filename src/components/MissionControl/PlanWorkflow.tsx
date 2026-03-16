import type { AgentStep } from "../../stores/agentManagerStore";
import { CheckCircle2, Circle, Loader2, AlertCircle } from "lucide-react";

/**
 * Color palette for plan steps — each step gets a unique vibrant color
 * so it's fun and easy to follow along.
 */
const STEP_COLORS = [
  { bg: "rgba(255,107,107,0.12)", border: "#ff6b6b", text: "#ff8a8a", glow: "rgba(255,107,107,0.25)" },  // coral
  { bg: "rgba(255,165,51,0.12)", border: "#ffa533", text: "#ffb85c", glow: "rgba(255,165,51,0.25)" },    // orange
  { bg: "rgba(255,217,61,0.12)", border: "#ffd93d", text: "#ffe066", glow: "rgba(255,217,61,0.25)" },    // yellow
  { bg: "rgba(107,255,107,0.12)", border: "#6bff6b", text: "#8aff8a", glow: "rgba(107,255,107,0.25)" },  // green
  { bg: "rgba(107,209,255,0.12)", border: "#6bd1ff", text: "#8adcff", glow: "rgba(107,209,255,0.25)" },  // cyan
  { bg: "rgba(163,107,255,0.12)", border: "#a36bff", text: "#b88aff", glow: "rgba(163,107,255,0.25)" },  // purple
  { bg: "rgba(255,107,218,0.12)", border: "#ff6bda", text: "#ff8ae3", glow: "rgba(255,107,218,0.25)" },  // pink
  { bg: "rgba(107,255,209,0.12)", border: "#6bffd1", text: "#8affdc", glow: "rgba(107,255,209,0.25)" },  // mint
];

function getStepColor(index: number) {
  return STEP_COLORS[index % STEP_COLORS.length];
}

function StepIcon({ status, color }: { status: AgentStep["status"]; color: string }) {
  switch (status) {
    case "done":
      return <CheckCircle2 size={16} color={color} />;
    case "running":
      return (
        <div className="plan-step-active" style={{ display: "flex" }}>
          <Loader2 size={16} color={color} style={{ animation: "spin 1s linear infinite" }} />
        </div>
      );
    case "error":
      return <AlertCircle size={16} color="#e64545" />;
    default:
      return <Circle size={16} color="#444" />;
  }
}

interface PlanWorkflowProps {
  steps: AgentStep[];
  compact?: boolean;
}

export function PlanWorkflow({ steps, compact = false }: PlanWorkflowProps) {
  if (steps.length === 0) return null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: compact ? 4 : 0 }}>
      {/* Progress summary bar */}
      <div style={{
        display: "flex", gap: 2, height: 4, borderRadius: 4,
        overflow: "hidden", marginBottom: compact ? 4 : 12,
      }}>
        {steps.map((step, i) => {
          const c = getStepColor(i);
          return (
            <div
              key={step.id}
              style={{
                flex: 1,
                background: step.status === "done" ? c.border :
                             step.status === "running" ? c.border :
                             step.status === "error" ? "#e64545" : "#333",
                opacity: step.status === "running" ? 1 : step.status === "done" ? 0.9 : 0.3,
                transition: "all 0.5s ease",
                boxShadow: step.status === "running" ? `0 0 8px ${c.glow}` : "none",
              }}
              className={step.status === "running" ? "plan-step-active" : ""}
            />
          );
        })}
      </div>

      {/* Step cards */}
      {steps.map((step, i) => {
        const c = getStepColor(i);
        const isActive = step.status === "running";
        const isDone = step.status === "done";
        const isLast = i === steps.length - 1;

        return (
          <div key={step.id} style={{ display: "flex", gap: compact ? 8 : 12 }}>
            {/* Timeline connector */}
            <div style={{
              display: "flex", flexDirection: "column", alignItems: "center",
              width: 20, flexShrink: 0,
            }}>
              <StepIcon status={step.status} color={c.border} />
              {!isLast && (
                <div style={{
                  width: 2,
                  flex: 1,
                  minHeight: compact ? 8 : 16,
                  background: isDone ? `linear-gradient(${c.border}, ${getStepColor(i + 1).border})` : "#333",
                  transition: "background 0.5s",
                }} />
              )}
            </div>

            {/* Step card */}
            <div
              style={{
                flex: 1,
                background: isActive ? c.bg : isDone ? `${c.bg}` : "transparent",
                border: isActive ? `1px solid ${c.border}55` : isDone ? `1px solid ${c.border}33` : "1px solid transparent",
                borderRadius: 8,
                padding: compact ? "6px 10px" : "10px 14px",
                marginBottom: compact ? 0 : 4,
                boxShadow: isActive ? `0 0 20px ${c.glow}, inset 0 0 20px ${c.glow}` : "none",
                transition: "all 0.4s ease",
              }}
              className={isActive ? "plan-step-active" : ""}
            >
              <div style={{
                fontSize: compact ? 11 : 13,
                fontWeight: isActive ? 600 : 500,
                color: isActive ? c.text : isDone ? c.text : "#888",
                transition: "color 0.3s",
              }}>
                <span style={{
                  display: "inline-block",
                  width: compact ? 16 : 20,
                  fontSize: compact ? 9 : 10,
                  fontWeight: 700,
                  color: isActive || isDone ? c.border : "#555",
                  opacity: 0.8,
                }}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                {step.label}
              </div>
              {step.detail && (
                <div style={{
                  fontSize: compact ? 10 : 11,
                  color: "#666",
                  marginTop: 3,
                  paddingLeft: compact ? 16 : 20,
                }}>
                  {step.detail}
                </div>
              )}
            </div>
          </div>
        );
      })}

      {/* Spin keyframe injected inline */}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
