import { memo } from "react";
import type { ExecutionLogEntry } from "../types";

interface ExecutionLogProps {
  entries: ExecutionLogEntry[];
}

const statusColors: Record<string, string> = {
  success: "#22c55e",
  failure: "#ef4444",
  skipped: "#eab308",
};

function ExecutionLog({ entries }: ExecutionLogProps) {
  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-gray-500 gap-2">
        <span className="text-2xl">○</span>
        <span className="text-sm">No execution log entries yet</span>
        <span className="text-xs text-gray-600">
          Entries appear as agents complete tasks
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1 p-4 overflow-y-auto h-full">
      <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
        Execution Log ({entries.length} entries)
      </h3>
      {entries.map((entry, i) => (
        <div
          key={i}
          className="bg-surface-raised rounded-lg border border-border/50 p-3 text-[11px]"
        >
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-2">
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{
                  background: statusColors[entry.status] || "#6b7280",
                }}
              />
              <span className="font-mono text-gray-300">{entry.task_id}</span>
              <span className="text-gray-500">·</span>
              <span className="text-gray-400">{entry.agent_id}</span>
            </div>
            <span className="text-gray-600 font-mono">
              {new Date(entry.timestamp).toLocaleTimeString()}
            </span>
          </div>
          <div className="text-gray-300 mb-1">{entry.action}</div>
          {entry.output_summary && (
            <div className="text-gray-500 text-[10px] border-t border-border/30 pt-1 mt-1">
              {entry.output_summary}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export default memo(ExecutionLog);
