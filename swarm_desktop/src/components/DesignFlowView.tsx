import { useMemo, useState, useCallback } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  type Node,
  type Edge,
  BackgroundVariant,
  MarkerType,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import type { DesignFlowsData, DesignFlow, FlowScreenType } from "../types";
import { SCREEN_TYPE_COLORS, TRANSITION_TYPE_COLORS } from "../types";
import ScreenNode from "./ScreenNode";
import type { ScreenNodeData } from "./ScreenNode";

interface DesignFlowViewProps {
  flowsData: DesignFlowsData;
}

const nodeTypes = { screenNode: ScreenNode };

// Colors per flow (cycled if more than 4 flows)
const FLOW_COLORS = ["#8b5cf6", "#3b82f6", "#22c55e", "#f59e0b", "#ef4444", "#ec4899"];

// Layout constants
const NODE_WIDTH = 240;
const NODE_HEIGHT = 140;
const H_GAP = 60;
const V_GAP = 80;
const FLOW_GAP = 120;

/**
 * Build a layered layout for all screens within a single flow
 * Returns nodes and edges plus the bounding box width/height
 */
function layoutFlow(
  flow: DesignFlow,
  flowColor: string,
  offsetX: number,
  offsetY: number
) {
  const nodes: Node[] = [];
  const edges: Edge[] = [];

  const screenIds = flow.screens.map((s) => s.id);
  const screenMap = Object.fromEntries(flow.screens.map((s) => [s.id, s]));

  // Build adjacency for depth calc (only transitions within this flow's screens)
  const incomingFrom: Record<string, string[]> = {};
  screenIds.forEach((id) => (incomingFrom[id] = []));

  flow.transitions.forEach((t) => {
    if (screenMap[t.from] && screenMap[t.to]) {
      incomingFrom[t.to]?.push(t.from);
    }
  });

  // Compute depth via BFS from roots (nodes with no incoming)
  const depthMap: Record<string, number> = {};

  function getDepth(id: string, visited: Set<string> = new Set()): number {
    if (depthMap[id] !== undefined) return depthMap[id];
    if (visited.has(id)) return 0;
    visited.add(id);
    const parents = incomingFrom[id] || [];
    if (parents.length === 0) {
      depthMap[id] = 0;
      return 0;
    }
    const maxParent = Math.max(...parents.map((p) => getDepth(p, visited)));
    depthMap[id] = maxParent + 1;
    return depthMap[id];
  }

  screenIds.forEach((id) => getDepth(id));

  // Group by depth
  const levels: Record<number, string[]> = {};
  screenIds.forEach((id) => {
    const d = depthMap[id] ?? 0;
    if (!levels[d]) levels[d] = [];
    levels[d].push(id);
  });

  const maxLevel = Math.max(...Object.values(depthMap), 0);

  // Create nodes
  for (let level = 0; level <= maxLevel; level++) {
    const idsAtLevel = levels[level] || [];
    const totalWidth =
      idsAtLevel.length * NODE_WIDTH + (idsAtLevel.length - 1) * H_GAP;
    const startX = offsetX - totalWidth / 2 + NODE_WIDTH / 2;

    idsAtLevel.forEach((id, idx) => {
      const screen = screenMap[id];
      if (!screen) return;

      const nodeData: ScreenNodeData = {
        screenId: id,
        label: screen.label,
        description: screen.description,
        nodeId: screen.node_id,
        screenType: screen.type,
        flowColor,
      };

      nodes.push({
        id: `${flow.id}__${id}`,
        type: "screenNode",
        position: {
          x: startX + idx * (NODE_WIDTH + H_GAP),
          y: offsetY + level * (NODE_HEIGHT + V_GAP),
        },
        data: nodeData as unknown as Record<string, unknown>,
      });
    });
  }

  // Create edges for transitions within this flow's screens
  flow.transitions.forEach((t) => {
    if (!screenMap[t.from] || !screenMap[t.to]) return;

    const transColor = TRANSITION_TYPE_COLORS[t.type];

    edges.push({
      id: `${flow.id}__${t.from}->${t.to}`,
      source: `${flow.id}__${t.from}`,
      target: `${flow.id}__${t.to}`,
      animated: t.type === "auto",
      label: t.trigger,
      labelStyle: { fill: "#9ca3af", fontSize: 10, fontWeight: 500 },
      labelBgStyle: { fill: "#161922", fillOpacity: 0.9 },
      labelBgPadding: [6, 3] as [number, number],
      labelBgBorderRadius: 4,
      style: { stroke: transColor, strokeWidth: 2 },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: transColor,
        width: 16,
        height: 16,
      },
    });
  });

  const totalHeight = (maxLevel + 1) * (NODE_HEIGHT + V_GAP);
  const maxWidth = Math.max(
    ...Object.values(levels).map(
      (ids) => ids.length * NODE_WIDTH + (ids.length - 1) * H_GAP
    ),
    NODE_WIDTH
  );

  return { nodes, edges, width: maxWidth, height: totalHeight };
}

/**
 * Build cross-flow edges (transitions where from/to are in different flows)
 */
function buildCrossFlowEdges(flows: DesignFlow[]): Edge[] {
  const edges: Edge[] = [];

  // Build a lookup: screenId → flowId
  const screenToFlow: Record<string, string> = {};
  flows.forEach((flow) => {
    flow.screens.forEach((s) => {
      screenToFlow[s.id] = flow.id;
    });
  });

  flows.forEach((flow) => {
    flow.transitions.forEach((t) => {
      const fromFlow = screenToFlow[t.from];
      const toFlow = screenToFlow[t.to];
      if (fromFlow && toFlow && fromFlow !== toFlow) {
        const edgeId = `cross__${fromFlow}__${t.from}->${toFlow}__${t.to}`;
        const transColor = TRANSITION_TYPE_COLORS[t.type];

        edges.push({
          id: edgeId,
          source: `${fromFlow}__${t.from}`,
          target: `${toFlow}__${t.to}`,
          animated: true,
          label: t.trigger,
          labelStyle: { fill: "#d1d5db", fontSize: 10, fontWeight: 500 },
          labelBgStyle: { fill: "#0f1117", fillOpacity: 0.95 },
          labelBgPadding: [6, 3] as [number, number],
          labelBgBorderRadius: 4,
          style: {
            stroke: transColor,
            strokeWidth: 1.5,
            strokeDasharray: "6 3",
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: transColor,
            width: 14,
            height: 14,
          },
        });
      }
    });
  });

  return edges;
}

export default function DesignFlowView({ flowsData }: DesignFlowViewProps) {
  const [selectedFlow, setSelectedFlow] = useState<string | null>(null);

  const handleFlowFilter = useCallback((flowId: string | null) => {
    setSelectedFlow(flowId);
  }, []);

  const { nodes, edges } = useMemo(() => {
    const allNodes: Node[] = [];
    const allEdges: Edge[] = [];

    const visibleFlows = selectedFlow
      ? flowsData.flows.filter((f) => f.id === selectedFlow)
      : flowsData.flows;

    let currentOffsetX = 0;

    visibleFlows.forEach((flow, idx) => {
      const flowColor = FLOW_COLORS[idx % FLOW_COLORS.length];

      // Pre-calculate width to center the flow layout
      const screenIds = flow.screens.map((s) => s.id);
      const screenMap = Object.fromEntries(flow.screens.map((s) => [s.id, s]));
      const incomingFrom: Record<string, string[]> = {};
      screenIds.forEach((id) => (incomingFrom[id] = []));
      flow.transitions.forEach((t) => {
        if (screenMap[t.from] && screenMap[t.to]) {
          incomingFrom[t.to]?.push(t.from);
        }
      });
      const depthMap: Record<string, number> = {};
      function preDepth(id: string, visited: Set<string> = new Set()): number {
        if (depthMap[id] !== undefined) return depthMap[id];
        if (visited.has(id)) return 0;
        visited.add(id);
        const parents = incomingFrom[id] || [];
        if (parents.length === 0) { depthMap[id] = 0; return 0; }
        depthMap[id] = Math.max(...parents.map((p) => preDepth(p, visited))) + 1;
        return depthMap[id];
      }
      screenIds.forEach((id) => preDepth(id));
      const preLevels: Record<number, string[]> = {};
      screenIds.forEach((id) => {
        const d = depthMap[id] ?? 0;
        if (!preLevels[d]) preLevels[d] = [];
        preLevels[d].push(id);
      });
      const estWidth = Math.max(
        ...Object.values(preLevels).map(
          (ids) => ids.length * NODE_WIDTH + (ids.length - 1) * H_GAP
        ),
        NODE_WIDTH
      );

      const { nodes, edges, width } = layoutFlow(
        flow,
        flowColor,
        currentOffsetX + estWidth / 2,
        0
      );

      // Add flow label node
      allNodes.push({
        id: `label__${flow.id}`,
        type: "default",
        position: { x: currentOffsetX, y: -60 },
        data: { label: flow.name },
        selectable: false,
        draggable: false,
        style: {
          background: `${flowColor}20`,
          border: `1px solid ${flowColor}60`,
          borderRadius: 8,
          color: flowColor,
          fontSize: 13,
          fontWeight: 600,
          padding: "6px 14px",
          cursor: "default",
        },
      });

      allNodes.push(...nodes);
      allEdges.push(...edges);

      currentOffsetX += width + FLOW_GAP;
    });

    // Cross-flow edges (only when showing all flows)
    if (!selectedFlow) {
      allEdges.push(...buildCrossFlowEdges(flowsData.flows));
    }

    return { nodes: allNodes, edges: allEdges };
  }, [flowsData, selectedFlow]);

  return (
    <div className="flex flex-col w-full h-full">
      {/* Flow filter bar */}
      <div className="flex items-center gap-2 px-4 py-2 border-b border-border bg-surface-raised shrink-0">
        <span className="text-xs text-gray-500 mr-1">Flows:</span>
        <button
          onClick={() => handleFlowFilter(null)}
          className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
            selectedFlow === null
              ? "bg-surface-overlay text-white"
              : "text-gray-500 hover:text-gray-300"
          }`}
        >
          All
        </button>
        {flowsData.flows.map((flow, idx) => (
          <button
            key={flow.id}
            onClick={() => handleFlowFilter(flow.id)}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
              selectedFlow === flow.id
                ? "bg-surface-overlay text-white"
                : "text-gray-500 hover:text-gray-300"
            }`}
            style={
              selectedFlow === flow.id
                ? { borderBottom: `2px solid ${FLOW_COLORS[idx % FLOW_COLORS.length]}` }
                : undefined
            }
          >
            {flow.name}
          </button>
        ))}
        <div className="ml-auto text-[10px] text-gray-600">
          Updated: {flowsData.last_updated}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 px-4 py-1.5 border-b border-border bg-surface shrink-0">
        <span className="text-[10px] text-gray-600 mr-1">Screen types:</span>
        {(Object.entries(SCREEN_TYPE_COLORS) as [FlowScreenType, string][]).map(
          ([type, color]) => (
            <span key={type} className="flex items-center gap-1 text-[10px]" style={{ color }}>
              <span
                className="inline-block w-2 h-2 rounded-full"
                style={{ background: color }}
              />
              {type}
            </span>
          )
        )}
        <span className="text-[10px] text-gray-600 ml-4 mr-1">Transition:</span>
        <span className="text-[10px] text-green-500">── navigate</span>
        <span className="text-[10px] text-yellow-500">── state-change</span>
        <span className="text-[10px] text-gray-500">⋯ auto</span>
      </div>

      {/* ReactFlow canvas */}
      <div className="flex-1">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.4 }}
          minZoom={0.2}
          maxZoom={2}
          proOptions={{ hideAttribution: true }}
          nodesDraggable={false}
        >
          <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#1c2030" />
          <Controls showInteractive={false} />
          <MiniMap
            nodeStrokeWidth={3}
            nodeColor={(node) => {
              const data = node.data as unknown as ScreenNodeData;
              if (data?.screenType) {
                return SCREEN_TYPE_COLORS[data.screenType] || "#6b7280";
              }
              // Flow label nodes
              return (node.style?.color as string) || "#6b7280";
            }}
            maskColor="rgba(15, 17, 23, 0.7)"
          />
        </ReactFlow>
      </div>
    </div>
  );
}
