import { useState, useEffect, useCallback } from "react";
import type { Property, SearchSession, DataStore } from "../types";

interface UsePropertiesResult {
  properties: Property[];
  sessions: SearchSession[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useProperties(): UsePropertiesResult {
  const [properties, setProperties] = useState<Property[]>([]);
  const [sessions, setSessions] = useState<SearchSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const response = await fetch("/api/properties");

      if (!response.ok) {
        throw new Error(`Failed to fetch: ${response.status}`);
      }

      const store = (await response.json()) as DataStore;
      setSessions(store.sessions);

      const allProperties = store.sessions.flatMap((s) => s.properties);
      setProperties(allProperties);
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

  return { properties, sessions, loading, error, refresh: fetchData };
}
