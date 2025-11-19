"use client";

import { useState, useCallback } from "react";
import type { OdontologyStatistics } from "@/src/domain/entities/OdontologyStatistics";
import { useApi } from "./useApi";

interface UseOdontologyStatisticsReturn {
  statistics: OdontologyStatistics | null;
  loading: boolean;
  error: string | null;
  loadStatistics: (doctorId?: string) => Promise<void>;
}

export const useOdontologyStatistics = (): UseOdontologyStatisticsReturn => {
  const [statistics, setStatistics] = useState<OdontologyStatistics | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { makeRequest } = useApi();

  const loadStatistics = useCallback(
    async (doctorId?: string) => {
      setLoading(true);
      setError(null);

      const url = doctorId
        ? `/api/odontologia/statistics?doctorId=${doctorId}`
        : "/api/odontologia/statistics";

      const { ok, data, error } = await makeRequest<OdontologyStatistics>(url, {
        method: "GET",
      });

      if (ok && data) {
        setStatistics(data);
      } else {
        setError(error || "Error al cargar estadísticas de odontología");
      }

      setLoading(false);
    },
    [makeRequest]
  );

  return {
    statistics,
    loading,
    error,
    loadStatistics,
  };
};
