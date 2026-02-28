import type { FeatureState, ExecutionLogEntry, DirEntry } from "../types";

// ── Copilot result types ──
export interface CopilotResult {
  ok: boolean;
  error?: string;
}
export interface CopilotSessionResult extends CopilotResult {
  sessionId?: string;
}
export interface CopilotMessageResult extends CopilotResult {
  messageId?: string;
}
export interface CopilotSendAndWaitResult extends CopilotResult {
  content?: string | null;
}
export interface CopilotEvent {
  sessionId: string;
  type: string;
  content?: string;
}

// Type definition for the API exposed by the preload script
export interface ElectronAPI {
  readFeatureState: () => Promise<FeatureState>;
  readMasterPlan: () => Promise<string>;
  readTaskPlan: (fileName: string) => Promise<string>;
  readExecutionLog: () => Promise<ExecutionLogEntry[]>;
  getStatesPath: () => Promise<string>;

  // File browser APIs
  listDirectoryTree: (relativePath?: string) => Promise<DirEntry[]>;
  readStateFile: (relativePath: string) => Promise<string>;
  writeStateFile: (relativePath: string, content: string) => Promise<{ ok: boolean }>;
  updateTaskStatus: (taskId: string, newStatus: string) => Promise<{ ok: boolean; state: FeatureState }>;

  onStateChanged: (
    callback: (event: { file: string; kind: string }) => void
  ) => () => void;

  // VS Code Copilot Chat
  launchVSCodeChat: (opts: {
    prompt: string;
    mode?: string;
    files?: string[];
    reuseWindow?: boolean;
    newWindow?: boolean;
    maximize?: boolean;
  }) => Promise<CopilotResult>;

  // Copilot SDK
  copilotPing: () => Promise<CopilotResult & { data?: string }>;
  copilotCreateSession: (opts: {
    model?: string;
    sessionId?: string;
  }) => Promise<CopilotSessionResult>;
  copilotSendMessage: (opts: {
    sessionId: string;
    prompt: string;
  }) => Promise<CopilotMessageResult>;
  copilotSendAndWait: (opts: {
    sessionId: string;
    prompt: string;
    timeout?: number;
  }) => Promise<CopilotSendAndWaitResult>;
  copilotDestroySession: (sessionId: string) => Promise<CopilotResult>;
  copilotStop: () => Promise<CopilotResult>;
  onCopilotEvent: (callback: (event: CopilotEvent) => void) => () => void;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}

function getAPI(): ElectronAPI {
  if (!window.electronAPI) {
    throw new Error(
      "Electron API not available. Make sure you're running inside Electron with a working preload script."
    );
  }
  return window.electronAPI;
}

/**
 * Reads and parses .swarm_state/state.json
 */
export async function readFeatureState(): Promise<FeatureState> {
  return getAPI().readFeatureState();
}

/**
 * Reads .swarm_state/master_plan.md as raw markdown
 */
export async function readMasterPlan(): Promise<string> {
  return getAPI().readMasterPlan();
}

/**
 * Reads a specific task plan from .swarm_state/plan_phases/
 */
export async function readTaskPlan(fileName: string): Promise<string> {
  return getAPI().readTaskPlan(fileName);
}

/**
 * Reads .swarm_state/execution_log.json
 */
export async function readExecutionLog(): Promise<ExecutionLogEntry[]> {
  return getAPI().readExecutionLog();
}

/**
 * Returns the resolved path of the states directory
 */
export async function getStatesPath(): Promise<string> {
  return getAPI().getStatesPath();
}

/**
 * Subscribe to file watcher events. Returns an unsubscribe function.
 */
export function onStateChanged(
  callback: (event: { file: string; kind: string }) => void
): () => void {
  if (!window.electronAPI) {
    console.warn("[swarm_desktop] electronAPI not available for onStateChanged");
    return () => {};
  }
  return window.electronAPI.onStateChanged(callback);
}

// ── VS Code Copilot Chat ──

export async function launchVSCodeChat(opts: {
  prompt: string;
  mode?: string;
  files?: string[];
  reuseWindow?: boolean;
  newWindow?: boolean;
  maximize?: boolean;
}) {
  return getAPI().launchVSCodeChat(opts);
}

// ── Copilot SDK wrappers ──

export async function copilotPing() {
  return getAPI().copilotPing();
}

export async function copilotCreateSession(opts: {
  model?: string;
  sessionId?: string;
}) {
  return getAPI().copilotCreateSession(opts);
}

export async function copilotSendMessage(opts: {
  sessionId: string;
  prompt: string;
}) {
  return getAPI().copilotSendMessage(opts);
}

export async function copilotSendAndWait(opts: {
  sessionId: string;
  prompt: string;
  timeout?: number;
}) {
  return getAPI().copilotSendAndWait(opts);
}

export async function copilotDestroySession(sessionId: string) {
  return getAPI().copilotDestroySession(sessionId);
}

export async function copilotStop() {
  return getAPI().copilotStop();
}

export function onCopilotEvent(
  callback: (event: CopilotEvent) => void
): () => void {
  if (!window.electronAPI) {
    console.warn("[swarm_desktop] electronAPI not available for onCopilotEvent");
    return () => {};
  }
  return window.electronAPI.onCopilotEvent(callback);
}

// ── File browser wrappers ──

export async function listDirectoryTree(relativePath?: string): Promise<DirEntry[]> {
  return getAPI().listDirectoryTree(relativePath);
}

export async function readStateFile(relativePath: string): Promise<string> {
  return getAPI().readStateFile(relativePath);
}

export async function writeStateFile(relativePath: string, content: string): Promise<{ ok: boolean }> {
  return getAPI().writeStateFile(relativePath, content);
}

export async function updateTaskStatus(taskId: string, newStatus: string): Promise<{ ok: boolean; state: FeatureState }> {
  return getAPI().updateTaskStatus(taskId, newStatus);
}
