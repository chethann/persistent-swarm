import { memo } from "react";
import type { TaskStatus } from "../types";
import { STATUS_COLORS, STATUS_LABELS } from "../types";

interface StatusBadgeProps {
  status: TaskStatus;
  size?: "sm" | "md";
}

function StatusBadge({ status, size = "md" }: StatusBadgeProps) {
  const color = STATUS_COLORS[status];
  const label = STATUS_LABELS[status];
  const isSmall = size === "sm";

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full font-medium"
      style={{
        padding: isSmall ? "1px 8px" : "2px 10px",
        fontSize: isSmall ? "10px" : "11px",
        color,
        background: `${color}18`,
        border: `1px solid ${color}40`,
      }}
    >
      <span
        className={`inline-block rounded-full ${
          status === "in_progress" || status === "in_review" ? "animate-pulse" : ""
        }`}
        style={{
          width: isSmall ? 5 : 6,
          height: isSmall ? 5 : 6,
          background: color,
        }}
      />
      {label}
    </span>
  );
}

export default memo(StatusBadge);
