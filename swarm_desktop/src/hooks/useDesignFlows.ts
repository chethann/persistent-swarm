import { useState, useEffect, useCallback } from "react";
import { readStateFile, onStateChanged } from "../api/electron";
import type { DesignFlowsData } from "../types";

interface UseDesignFlowsReturn {
  flowsData: DesignFlowsData | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

const DESIGN_FLOWS_PATH = "design_flows.json";

/**
 * Hook to load design_flows.json from .swarm_state/ and
 * auto-refresh when the file changes.
 */
export function useDesignFlows(): UseDesignFlowsReturn {
  const [flowsData, setFlowsData] = useState<DesignFlowsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const raw = await readStateFile(DESIGN_FLOWS_PATH);
      const data = JSON.parse(raw) as DesignFlowsData;
      setFlowsData(data);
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

  // Auto-refresh on file changes
  useEffect(() => {
    const unlisten = onStateChanged((event) => {
      if (event.file.includes("design_flows")) {
        refresh();
      }
    });
    return () => {
      unlisten();
    };
  }, [refresh]);

  return { flowsData, loading, error, refresh };
}
