import { memo, type CSSProperties } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import type { TaskDetail, TaskStatus } from "../types";
import { STATUS_COLORS, STATUS_LABELS } from "../types";

export interface TaskNodeData extends Record<string, unknown> {
  taskId: string;
  task: TaskDetail;
  isResume: boolean;
  onSelect: (taskId: string) => void;
}

const statusIcons: Record<TaskStatus, string> = {
  approved: "✓",
  in_progress: "⟳",
  pending: "○",
  blocked: "✕",
  in_review: "◎",
};

function TaskNode({ data }: NodeProps) {
  const { taskId, task, isResume, onSelect } = data as unknown as TaskNodeData;
  const color = STATUS_COLORS[task.status as TaskStatus];
  const isActive = task.status === "in_progress";
  const isReview = task.status === "in_review";

  const nodeStyle: CSSProperties = {
    background: "#161922",
    border: `2px solid ${color}`,
    borderRadius: 12,
    padding: "14px 18px",
    minWidth: 220,
    maxWidth: 280,
    cursor: "pointer",
    transition: "all 0.2s ease",
    position: "relative",
  };

  return (
    <div
      className={isActive ? "node-in-progress" : isReview ? "node-in-review" : ""}
      style={nodeStyle}
      onClick={() => onSelect(taskId)}
    >
      {/* Incoming handle */}
      <Handle
        type="target"
        position={Position.Top}
        style={{ background: "#3b4254", width: 8, height: 8, border: "none" }}
      />

      {/* Resume indicator */}
      {isResume && (
        <div
          className="absolute -top-2 -right-2 rounded-full text-[9px] font-bold text-white px-1.5 py-0.5"
          style={{ background: "#8b5cf6" }}
        >
          NEXT
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] font-mono text-gray-500">{taskId}</span>
        <span
          className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium"
          style={{
            color,
            background: `${color}18`,
            border: `1px solid ${color}40`,
          }}
        >
          <span className={isActive ? "animate-spin" : ""}>
            {statusIcons[task.status as TaskStatus]}
          </span>
          {STATUS_LABELS[task.status as TaskStatus]}
        </span>
      </div>

      {/* Title */}
      <div className="text-sm font-medium text-gray-200 mb-1.5 leading-tight">
        {task.title}
      </div>

      {/* Task name */}
      <div className="text-[11px] text-gray-500 font-mono">{task.name}</div>

      {/* Result log if approved */}
      {task.status === "approved" && task.result_log && (
        <div className="mt-2 text-[10px] text-gray-400 line-clamp-2 border-t border-gray-700/50 pt-2">
          {task.result_log}
        </div>
      )}

      {/* Blocking issues */}
      {task.blocking_issues.length > 0 && (
        <div className="mt-2 text-[10px] text-red-400 border-t border-red-900/30 pt-2">
          ⚠ {task.blocking_issues[0]}
        </div>
      )}

      {/* Outgoing handle */}
      <Handle
        type="source"
        position={Position.Bottom}
        style={{ background: "#3b4254", width: 8, height: 8, border: "none" }}
      />
    </div>
  );
}

export default memo(TaskNode);
