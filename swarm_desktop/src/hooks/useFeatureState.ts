import { useState, useEffect, useCallback } from "react";
import { readFeatureState, readExecutionLog, onStateChanged } from "../api/electron";
import type { FeatureState, ExecutionLogEntry, StateChangeEvent } from "../types";

interface UseFeatureStateReturn {
  state: FeatureState | null;
  executionLog: ExecutionLogEntry[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  lastEvent: StateChangeEvent | null;
}

/**
 * Central hook that loads state from the Electron backend and
 * subscribes to file-change events emitted by the chokidar watcher.
 */
export function useFeatureState(): UseFeatureStateReturn {
  const [state, setState] = useState<FeatureState | null>(null);
  const [executionLog, setExecutionLog] = useState<ExecutionLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastEvent, setLastEvent] = useState<StateChangeEvent | null>(null);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [featureState, log] = await Promise.all([
        readFeatureState(),
        readExecutionLog(),
      ]);
      setState(featureState);
      setExecutionLog(log);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    refresh();
  }, [refresh]);

  // Subscribe to state-changed events from the chokidar file watcher
  useEffect(() => {
    const unlisten = onStateChanged((event) => {
      setLastEvent({ file: event.file, kind: event.kind as StateChangeEvent["kind"] });
      // Auto-refresh when state files change
      refresh();
    });

    return () => {
      unlisten();
    };
  }, [refresh]);

  return { state, executionLog, loading, error, refresh, lastEvent };
}
