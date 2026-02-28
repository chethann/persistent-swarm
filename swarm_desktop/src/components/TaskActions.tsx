import { memo, useState, useCallback } from "react";
import type { TaskDetail, TaskStatus } from "../types";
import { STATUS_COLORS, STATUS_LABELS } from "../types";
import { updateTaskStatus, launchVSCodeChat } from "../api/electron";

interface TaskActionsProps {
  taskId: string;
  task: TaskDetail;
  onStatusUpdated?: () => void;
}

// Allowed forward transitions
const STATUS_TRANSITIONS: Record<string, TaskStatus[]> = {
  pending: ["in_progress"],
  in_progress: ["in_review", "blocked"],
  in_review: ["approved", "in_progress"], // can send back
  blocked: ["in_progress", "pending"],
  approved: [], // terminal
};

// Button appearance per target status
const TRANSITION_STYLES: Record<string, { bg: string; border: string; text: string; label: string }> = {
  in_progress: {
    bg: "bg-blue-500/10 hover:bg-blue-500/20",
    border: "border-blue-500/30",
    text: "text-blue-400 hover:text-blue-300",
    label: "Start Progress",
  },
  in_review: {
    bg: "bg-yellow-500/10 hover:bg-yellow-500/20",
    border: "border-yellow-500/30",
    text: "text-yellow-400 hover:text-yellow-300",
    label: "Submit for Review",
  },
  approved: {
    bg: "bg-green-500/10 hover:bg-green-500/20",
    border: "border-green-500/30",
    text: "text-green-400 hover:text-green-300",
    label: "Approve",
  },
  blocked: {
    bg: "bg-red-500/10 hover:bg-red-500/20",
    border: "border-red-500/30",
    text: "text-red-400 hover:text-red-300",
    label: "Mark Blocked",
  },
  pending: {
    bg: "bg-gray-500/10 hover:bg-gray-500/20",
    border: "border-gray-500/30",
    text: "text-gray-400 hover:text-gray-300",
    label: "Reset to Pending",
  },
};

type ImplementOption = "coordinator" | "direct" | "custom";

function TaskActions({ taskId, task, onStatusUpdated }: TaskActionsProps) {
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showImplement, setShowImplement] = useState(false);
  const [implementOption, setImplementOption] = useState<ImplementOption>("coordinator");
  const [customAgent, setCustomAgent] = useState("");
  const [customPrompt, setCustomPrompt] = useState("");

  const transitions = STATUS_TRANSITIONS[task.status] || [];

  const handleStatusChange = useCallback(
    async (newStatus: TaskStatus) => {
      try {
        setUpdating(true);
        setError(null);
        await updateTaskStatus(taskId, newStatus);
        onStatusUpdated?.();
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      } finally {
        setUpdating(false);
      }
    },
    [taskId, onStatusUpdated]
  );

  const handleStartImplementing = useCallback(async () => {
    let prompt: string;
    let mode = "agent";

    switch (implementOption) {
      case "coordinator":
        prompt = `@Task-Coordinator Start implementing task ${taskId} — "${task.title}". Read the task plan from .swarm_state/plan_phases/${task.file} and coordinate the implementation. Use the tc-implement agent for the actual code changes.`;
        break;
      case "direct":
        prompt = `@tc-implement Implement task ${taskId} — "${task.title}". Read the task plan from .swarm_state/plan_phases/${task.file} and implement all required code changes following the plan steps.`;
        break;
      case "custom":
        if (!customAgent.trim() && !customPrompt.trim()) {
          setError("Please provide an agent name or prompt");
          return;
        }
        prompt = customAgent.trim()
          ? `@${customAgent.trim()} ${customPrompt.trim() || `Implement task ${taskId} — "${task.title}"`}`
          : customPrompt.trim();
        break;
    }

    await launchVSCodeChat({ prompt, mode, reuseWindow: true });
  }, [taskId, task, implementOption, customAgent, customPrompt]);

  return (
    <div className="flex flex-col gap-3">
      {/* Current status */}
      <div className="flex items-center gap-2">
        <span className="text-[10px] text-gray-500 uppercase tracking-wider">
          Status
        </span>
        <span
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium"
          style={{
            color: STATUS_COLORS[task.status as TaskStatus],
            background: `${STATUS_COLORS[task.status as TaskStatus]}18`,
            border: `1px solid ${STATUS_COLORS[task.status as TaskStatus]}40`,
          }}
        >
          {STATUS_LABELS[task.status as TaskStatus]}
        </span>
      </div>

      {/* Status transition buttons */}
      {transitions.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <span className="text-[10px] text-gray-500 uppercase tracking-wider">
            Actions
          </span>
          <div className="flex flex-wrap gap-2">
            {transitions.map((targetStatus) => {
              const style = TRANSITION_STYLES[targetStatus];
              return (
                <button
                  key={targetStatus}
                  onClick={() => handleStatusChange(targetStatus)}
                  disabled={updating}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-medium border transition-colors disabled:opacity-50 ${style.bg} ${style.border} ${style.text}`}
                >
                  {updating ? "..." : style.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Start Implementing (for pending/in_progress tasks) */}
      {(task.status === "pending" || task.status === "in_progress") && (
        <div className="flex flex-col gap-2 mt-1">
          <button
            onClick={() => setShowImplement(!showImplement)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-[12px] font-medium bg-accent-purple/10 hover:bg-accent-purple/20 border border-accent-purple/30 text-purple-400 hover:text-purple-300 transition-colors w-full justify-center"
          >
            <span>🚀</span> Start Implementing
          </button>

          {showImplement && (
            <div className="bg-surface rounded-lg border border-border p-3 flex flex-col gap-2">
              {/* Option selector */}
              <div className="flex flex-col gap-1.5">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name={`impl-${taskId}`}
                    checked={implementOption === "coordinator"}
                    onChange={() => setImplementOption("coordinator")}
                    className="accent-purple-500"
                  />
                  <span className="text-[11px] text-gray-300">
                    <strong className="text-purple-400">Task Coordinator</strong>{" "}
                    — coordinates via tc-implement
                  </span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name={`impl-${taskId}`}
                    checked={implementOption === "direct"}
                    onChange={() => setImplementOption("direct")}
                    className="accent-blue-500"
                  />
                  <span className="text-[11px] text-gray-300">
                    <strong className="text-blue-400">tc-implement</strong>{" "}
                    — implement directly
                  </span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name={`impl-${taskId}`}
                    checked={implementOption === "custom"}
                    onChange={() => setImplementOption("custom")}
                    className="accent-yellow-500"
                  />
                  <span className="text-[11px] text-gray-300">
                    <strong className="text-yellow-400">Custom</strong>{" "}
                    — specify agent & prompt
                  </span>
                </label>
              </div>

              {/* Custom agent/prompt fields */}
              {implementOption === "custom" && (
                <div className="flex flex-col gap-1.5 mt-1">
                  <input
                    type="text"
                    value={customAgent}
                    onChange={(e) => setCustomAgent(e.target.value)}
                    placeholder="Agent name (e.g. tc-implement)"
                    className="w-full px-2.5 py-1.5 rounded-md text-[11px] bg-surface-raised border border-border text-gray-300 placeholder-gray-600 focus:outline-none focus:border-blue-500/50"
                  />
                  <textarea
                    value={customPrompt}
                    onChange={(e) => setCustomPrompt(e.target.value)}
                    placeholder="Custom prompt..."
                    rows={3}
                    className="w-full px-2.5 py-1.5 rounded-md text-[11px] bg-surface-raised border border-border text-gray-300 placeholder-gray-600 resize-none focus:outline-none focus:border-blue-500/50"
                  />
                </div>
              )}

              {/* Launch button */}
              <button
                onClick={handleStartImplementing}
                className="px-3 py-1.5 rounded-lg text-[11px] font-medium bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/40 text-purple-300 hover:text-purple-200 transition-colors mt-1"
              >
                Launch in VS Code Chat →
              </button>

              {/* Note about proper agent */}
              <p className="text-[10px] text-gray-500 italic mt-1 leading-relaxed">
                💡 <strong>Note:</strong> Use the appropriate agent for your task.
                Task Coordinator orchestrates the full workflow including review.
                tc-implement handles code changes directly. You can also specify
                any custom agent configured in your workspace.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-center justify-between bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-1.5">
          <span className="text-[11px] text-red-400">{error}</span>
          <button
            onClick={() => setError(null)}
            className="text-red-400 hover:text-red-300 text-xs ml-2"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}

export default memo(TaskActions);
