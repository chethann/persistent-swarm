// ── Type definitions mirroring the state files ──

export interface TaskDetail {
  name: string;
  title: string;
  status: "approved" | "in_progress" | "pending" | "blocked" | "in_review";
  file: string;
  depends_on: string[];
  started_at: string | null;
  completed_at: string | null;
  result_log: string | null;
  blocking_issues: string[];
}

export interface FeatureState {
  $schema?: string;
  version: number;
  feature_name: string;
  created_at: string;
  last_updated_at: string;
  last_update_by: string;
  state: string;
  valid_states: string[];
  master_plan_path: string;
  plans_phases_path: string;
  execution_log_path: string;
  plans_phases_details: Record<string, TaskDetail>;
  resume_task_id: string;
  _hashes: Record<string, string>;
}

export interface ExecutionLogEntry {
  timestamp: string;
  agent_id: string;
  action: string;
  task_id: string;
  input_summary: string;
  output_summary: string;
  status: "success" | "failure" | "skipped";
}

export interface StateChangeEvent {
  file: string;
  kind: "create" | "modify" | "remove";
}

export interface DirEntry {
  name: string;
  isDirectory: boolean;
  path: string;
}

export type TaskStatus = TaskDetail["status"];

export const STATUS_COLORS: Record<TaskStatus, string> = {
  approved: "#22c55e",
  in_progress: "#3b82f6",
  pending: "#6b7280",
  blocked: "#ef4444",
  in_review: "#eab308",
};

export const STATUS_LABELS: Record<TaskStatus, string> = {
  approved: "Approved",
  in_progress: "In Progress",
  pending: "Pending",
  blocked: "Blocked",
  in_review: "In Review",
};

export const STATE_ORDER = [
  "ingestion",
  "analysis",
  "strategy_planning",
  "execution",
  "governance_qa",
] as const;

export const STATE_LABELS: Record<string, string> = {
  ingestion: "Ingestion",
  analysis: "Analysis",
  strategy_planning: "Strategy & Planning",
  execution: "Execution",
  governance_qa: "Governance & QA",
};

// ── Design Flows types ──

export type FlowScreenType = "primary" | "scroll-variant" | "state-variant";
export type FlowTransitionType = "navigate" | "state-change" | "auto";

export interface FlowScreen {
  id: string;
  node_id: string;
  label: string;
  description: string;
  type: FlowScreenType;
}

export interface FlowTransition {
  from: string;
  to: string;
  trigger: string;
  type: FlowTransitionType;
}

export interface DesignFlow {
  id: string;
  name: string;
  description: string;
  screens: FlowScreen[];
  transitions: FlowTransition[];
}

export interface DesignFlowsData {
  feature_name: string;
  figma_file_url: string;
  last_updated: string;
  flows: DesignFlow[];
}

export const SCREEN_TYPE_COLORS: Record<FlowScreenType, string> = {
  primary: "#8b5cf6",
  "scroll-variant": "#3b82f6",
  "state-variant": "#f59e0b",
};

export const TRANSITION_TYPE_COLORS: Record<FlowTransitionType, string> = {
  navigate: "#22c55e",
  "state-change": "#f59e0b",
  auto: "#6b7280",
};
