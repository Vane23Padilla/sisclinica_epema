"use client";

import { useState, useCallback } from "react";
import { useApi } from "./useApi";
import { MedicalStatistics } from "@/src/domain/entities/MedicalStatistics";

interface UseStatisticsReturn {
  statistics: MedicalStatistics | null;
  statisticsByType: MedicalStatistics | null;
  loading: boolean;
  error: string | null;
  loadStatistics: () => Promise<void>;
  loadStatisticsByType: (especialidad: string, tipo: string) => Promise<void>;
  getRealTimeUpdates: () => Promise<void>;
}

export const useMedicalStatistics = (): UseStatisticsReturn => {
  const [statistics, setStatistics] = useState<MedicalStatistics | null>(null);
  const [statisticsByType, setStatisticsByType] = useState<MedicalStatistics | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { makeRequest } = useApi();

  const loadStatistics = useCallback(async () => {
    setLoading(true);
    setError(null);

    const { ok, data, error } = await makeRequest<MedicalStatistics>(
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

  const loadStatisticsByType = useCallback(
  async (especialidad: string, tipo: string) => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams({ especialidad, tipo });
      const url = `/api/statistics?${params.toString()}`;

      const { ok, data, error } = await makeRequest<MedicalStatistics>(url, {
        method: "GET",
      });

      if (ok && data) {
        setStatisticsByType(data);
      } else {
        setError(error || "Error al cargar estadísticas");
      }
    } catch (err) {
      setError("Error al cargar estadísticas");
    } finally {
      setLoading(false);
    }
  }, [makeRequest]);

  const getRealTimeUpdates = useCallback(async () => {
    const { ok, data } = await makeRequest<Partial<MedicalStatistics>>(
      "/api/statistics/updates",
      { method: "GET" }
    );

    if (ok && data) {
      setStatistics((prev) => (prev ? { ...prev, ...data } : prev));
    }
  }, [makeRequest]);

  return {
    statistics,
    loading,
    error,
    loadStatistics,
    loadStatisticsByType,
    statisticsByType,
    getRealTimeUpdates,
  };
};
