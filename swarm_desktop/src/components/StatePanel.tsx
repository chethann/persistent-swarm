import { memo } from "react";
import type { FeatureState, TaskStatus } from "../types";
import { STATE_ORDER, STATE_LABELS, STATUS_COLORS } from "../types";
import StatusBadge from "./StatusBadge";

interface StatePanelProps {
  featureState: FeatureState;
  lastEvent: { file: string; kind: string } | null;
}

function StatePanel({ featureState, lastEvent }: StatePanelProps) {
  const tasks = Object.entries(featureState.plans_phases_details);
  const doneTasks = tasks.filter(([, t]) => t.status === "approved").length;
  const totalTasks = tasks.length;
  const progress = totalTasks > 0 ? (doneTasks / totalTasks) * 100 : 0;

  return (
    <div className="flex flex-col gap-4">
      {/* Feature header */}
      <div className="bg-surface-raised rounded-xl border border-border p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-white">
            {featureState.feature_name}
          </h2>
          <span className="text-[10px] text-gray-500 font-mono">
            v{featureState.version}
          </span>
        </div>

        {/* Progress bar */}
        <div className="mb-3">
          <div className="flex justify-between text-[11px] text-gray-400 mb-1">
            <span>Progress</span>
            <span>
              {doneTasks}/{totalTasks} tasks
            </span>
          </div>
          <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${progress}%`,
                background:
                  progress === 100
                    ? STATUS_COLORS.approved
                    : STATUS_COLORS.in_progress,
              }}
            />
          </div>
        </div>

        {/* Meta info */}
        <div className="grid grid-cols-2 gap-2 text-[11px]">
          <div>
            <span className="text-gray-500">Updated by</span>
            <div className="text-gray-300 font-mono truncate">
              {featureState.last_update_by}
            </div>
          </div>
          <div>
            <span className="text-gray-500">Updated at</span>
            <div className="text-gray-300 font-mono">
              {new Date(featureState.last_updated_at).toLocaleDateString()}
            </div>
          </div>
          <div>
            <span className="text-gray-500">Resume at</span>
            <div className="text-accent-purple font-mono font-medium">
              {featureState.resume_task_id}
            </div>
          </div>
          <div>
            <span className="text-gray-500">Created</span>
            <div className="text-gray-300 font-mono">
              {new Date(featureState.created_at).toLocaleDateString()}
            </div>
          </div>
        </div>
      </div>

      {/* Lifecycle pipeline */}
      <div className="bg-surface-raised rounded-xl border border-border p-4">
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
          Lifecycle
        </h3>
        <div className="flex flex-col gap-1">
          {STATE_ORDER.map((s, i) => {
            const isCurrent = featureState.state === s;
            const isPast =
              STATE_ORDER.indexOf(featureState.state as typeof s) > i;
            return (
              <div
                key={s}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[12px] transition-colors ${
                  isCurrent
                    ? "bg-blue-500/10 border border-blue-500/30 text-blue-400 font-medium"
                    : isPast
                      ? "text-green-400/70"
                      : "text-gray-600"
                }`}
              >
                <span
                  className="w-4 h-4 rounded-full flex items-center justify-center text-[10px] border"
                  style={{
                    borderColor: isCurrent
                      ? "#3b82f6"
                      : isPast
                        ? "#22c55e50"
                        : "#2a2f3e",
                    background: isPast ? "#22c55e20" : "transparent",
                    color: isCurrent
                      ? "#3b82f6"
                      : isPast
                        ? "#22c55e"
                        : "#4a5568",
                  }}
                >
                  {isPast ? "✓" : i + 1}
                </span>
                {STATE_LABELS[s]}
              </div>
            );
          })}
        </div>
      </div>

      {/* Task list */}
      <div className="bg-surface-raised rounded-xl border border-border p-4">
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
          Tasks
        </h3>
        <div className="flex flex-col gap-2">
          {tasks
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([id, task]) => (
              <div
                key={id}
                className="flex items-center justify-between px-3 py-2 rounded-lg bg-surface/50 border border-border/50"
              >
                <div className="flex flex-col gap-0.5">
                  <span className="text-[10px] font-mono text-gray-500">
                    {id}
                  </span>
                  <span className="text-[12px] text-gray-300 leading-tight">
                    {task.title}
                  </span>
                </div>
                <StatusBadge
                  status={task.status as TaskStatus}
                  size="sm"
                />
              </div>
            ))}
        </div>
      </div>

      {/* Live event indicator */}
      {lastEvent && (
        <div className="bg-surface-raised rounded-xl border border-border p-3">
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
            Last File Event
          </h3>
          <div className="flex items-center gap-2 text-[11px]">
            <span
              className="w-2 h-2 rounded-full animate-pulse"
              style={{ background: "#22c55e" }}
            />
            <span className="text-gray-300 font-mono">{lastEvent.file}</span>
            <span className="text-gray-500">({lastEvent.kind})</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default memo(StatePanel);
