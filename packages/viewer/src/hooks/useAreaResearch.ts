import { useState, useEffect, useCallback } from "react";
import type { AreaResearchReport } from "../types";

interface UseAreaResearchResult {
  reports: AreaResearchReport[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useAreaResearch(): UseAreaResearchResult {
  const [reports, setReports] = useState<AreaResearchReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const response = await fetch("/api/area-research");

      if (!response.ok) {
        throw new Error(`Failed to fetch: ${response.status}`);
      }

      const data = (await response.json()) as AreaResearchReport[];
      setReports(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();

    const interval = setInterval(fetchData, 10_000);
    return () => clearInterval(interval);
  }, [fetchData]);

  return { reports, loading, error, refresh: fetchData };
}
