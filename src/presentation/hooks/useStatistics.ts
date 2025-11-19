"use client";

import { useState, useCallback } from "react";
import type { Statistics } from "@/src/domain/entities/Statistics";
import { useApi } from "./useApi";

interface UseStatisticsReturn {
  statistics: Statistics | null;
  loading: boolean;
  error: string | null;
  loadStatistics: () => Promise<void>;
  getRealTimeUpdates: () => Promise<void>;
}

export const useStatistics = (): UseStatisticsReturn => {
  const [statistics, setStatistics] = useState<Statistics | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { makeRequest } = useApi();

  const loadStatistics = useCallback(async () => {
    setLoading(true);
    setError(null);

    const { ok, data, error } = await makeRequest<Statistics>(
      "/api/statistics",
      { method: "GET" }
    );

    if (ok && data) {
      setStatistics(data);
    } else {
      setError(error || "Error al cargar estadísticas");
    }

    setLoading(false);
  }, [makeRequest]);

  const getRealTimeUpdates = useCallback(async () => {
    const { ok, data } = await makeRequest<Partial<Statistics>>(
      "/api/statistics/updates",
      { method: "GET" }
    );

    if (ok && data) {
      // mergea lo nuevo con lo existente
      setStatistics((prev) => (prev ? { ...prev, ...data } : prev));
    }
  }, [makeRequest]);

  return {
    statistics,
    loading,
    error,
    loadStatistics,
    getRealTimeUpdates,
  };
};
