import { useMemo, useCallback, useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  type Node,
  type Edge,
  BackgroundVariant,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import type { FeatureState, TaskStatus } from "../types";
import { STATUS_COLORS } from "../types";
import TaskNode from "./TaskNode";
import type { TaskNodeData } from "./TaskNode";

interface GraphViewProps {
  featureState: FeatureState;
  onTaskSelect: (taskId: string) => void;
}

const nodeTypes = { taskNode: TaskNode };

// Layout constants
const NODE_WIDTH = 260;
const NODE_HEIGHT = 160;
const H_GAP = 80;
const V_GAP = 100;

export default function GraphView({
  featureState,
  onTaskSelect,
}: GraphViewProps) {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const handleSelect = useCallback(
    (taskId: string) => {
      setSelectedNodeId(taskId);
      onTaskSelect(taskId);
    },
    [onTaskSelect]
  );

  const { nodes, edges } = useMemo(() => {
    const tasks = featureState.plans_phases_details;
    const taskIds = Object.keys(tasks).sort(); // TASK-001, TASK-002, ...

    // Build a simple layered layout based on dependency depth
    const depthMap: Record<string, number> = {};

    function getDepth(id: string): number {
      if (depthMap[id] !== undefined) return depthMap[id];
      const task = tasks[id];
      if (!task || task.depends_on.length === 0) {
        depthMap[id] = 0;
        return 0;
      }
      const maxParentDepth = Math.max(
        ...task.depends_on.map((dep) => getDepth(dep))
      );
      depthMap[id] = maxParentDepth + 1;
      return depthMap[id];
    }

    taskIds.forEach((id) => getDepth(id));

    // Group by depth level
    const levels: Record<number, string[]> = {};
    taskIds.forEach((id) => {
      const d = depthMap[id];
      if (!levels[d]) levels[d] = [];
      levels[d].push(id);
    });

    const maxLevel = Math.max(...Object.keys(levels).map(Number));

    const nodes: Node[] = [];
    const edges: Edge[] = [];

    // Create nodes
    for (let level = 0; level <= maxLevel; level++) {
      const idsAtLevel = levels[level] || [];
      const totalWidth = idsAtLevel.length * NODE_WIDTH + (idsAtLevel.length - 1) * H_GAP;
      const startX = -totalWidth / 2;

      idsAtLevel.forEach((id, idx) => {
        const task = tasks[id];
        const nodeData: TaskNodeData = {
          taskId: id,
          task,
          isResume: id === featureState.resume_task_id,
          onSelect: handleSelect,
        };

        nodes.push({
          id,
          type: "taskNode",
          position: {
            x: startX + idx * (NODE_WIDTH + H_GAP),
            y: level * (NODE_HEIGHT + V_GAP),
          },
          data: nodeData as unknown as Record<string, unknown>,
          selected: id === selectedNodeId,
        });

        // Create edges from dependencies
        task.depends_on.forEach((depId) => {
          edges.push({
            id: `${depId}->${id}`,
            source: depId,
            target: id,
            animated: task.status === "in_progress",
            style: {
              stroke:
                task.status === "in_progress"
                  ? STATUS_COLORS.in_progress
                  : "#3b4254",
              strokeWidth: 2,
            },
          });
        });
      });
    }

    return { nodes, edges };
  }, [featureState, handleSelect, selectedNodeId]);

  return (
    <div className="w-full h-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        minZoom={0.3}
        maxZoom={1.5}
        proOptions={{ hideAttribution: true }}
        nodesDraggable={false}
      >
        <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#1c2030" />
        <Controls showInteractive={false} />
        <MiniMap
          nodeStrokeWidth={3}
          nodeColor={(node) => {
            const data = node.data as unknown as TaskNodeData;
            return STATUS_COLORS[data?.task?.status as TaskStatus] || "#6b7280";
          }}
          maskColor="rgba(15, 17, 23, 0.7)"
        />
      </ReactFlow>
    </div>
  );
}
