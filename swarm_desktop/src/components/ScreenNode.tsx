import { memo, type CSSProperties } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import type { FlowScreenType } from "../types";
import { SCREEN_TYPE_COLORS } from "../types";

export interface ScreenNodeData extends Record<string, unknown> {
  screenId: string;
  label: string;
  description: string;
  nodeId: string;
  screenType: FlowScreenType;
  flowColor: string;
}

const typeIcons: Record<FlowScreenType, string> = {
  primary: "◆",
  "scroll-variant": "▽",
  "state-variant": "◇",
};

const typeLabels: Record<FlowScreenType, string> = {
  primary: "Primary",
  "scroll-variant": "Scroll",
  "state-variant": "State",
};

function ScreenNode({ data }: NodeProps) {
  const { screenId, label, description, nodeId, screenType, flowColor } =
    data as unknown as ScreenNodeData;
  const color = SCREEN_TYPE_COLORS[screenType];

  const nodeStyle: CSSProperties = {
    background: "#161922",
    border: `2px solid ${flowColor}`,
    borderRadius: 12,
    padding: "12px 16px",
    minWidth: 200,
    maxWidth: 260,
    cursor: "default",
    transition: "all 0.2s ease",
    position: "relative",
  };

  return (
    <div style={nodeStyle}>
      {/* Incoming handle */}
      <Handle
        type="target"
        position={Position.Top}
        style={{ background: flowColor, width: 8, height: 8, border: "none" }}
      />

      {/* Type badge */}
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[10px] font-mono text-gray-500">{nodeId}</span>
        <span
          className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium"
          style={{
            color,
            background: `${color}18`,
            border: `1px solid ${color}40`,
          }}
        >
          {typeIcons[screenType]} {typeLabels[screenType]}
        </span>
      </div>

      {/* Screen label */}
      <div className="text-sm font-medium text-gray-200 mb-1 leading-tight">
        {label}
      </div>

      {/* Description */}
      <div className="text-[11px] text-gray-400 leading-relaxed line-clamp-2">
        {description}
      </div>

      {/* Screen ID */}
      <div className="mt-1.5 text-[10px] text-gray-600 font-mono">
        {screenId}
      </div>

      {/* Outgoing handle */}
      <Handle
        type="source"
        position={Position.Bottom}
        style={{ background: flowColor, width: 8, height: 8, border: "none" }}
      />
    </div>
  );
}

export default memo(ScreenNode);
