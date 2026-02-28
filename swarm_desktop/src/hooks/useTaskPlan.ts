import { useState, useCallback } from "react";
import { readTaskPlan } from "../api/electron";

interface UseTaskPlanReturn {
  content: string | null;
  loading: boolean;
  error: string | null;
  loadPlan: (fileName: string) => Promise<void>;
  clearPlan: () => void;
}

/**
 * Hook to load a specific task plan markdown file on demand.
 */
export function useTaskPlan(): UseTaskPlanReturn {
  const [content, setContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadPlan = useCallback(async (fileName: string) => {
    try {
      setLoading(true);
      setError(null);
      const md = await readTaskPlan(fileName);
      setContent(md);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  const clearPlan = useCallback(() => {
    setContent(null);
    setError(null);
  }, []);

  return { content, loading, error, loadPlan, clearPlan };
}
