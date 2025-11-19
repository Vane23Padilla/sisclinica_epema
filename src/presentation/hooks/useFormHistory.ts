// src/presentation/hooks/useFormHistory.ts
"use client";

import { useState, useCallback, useRef } from "react";
import { useApi } from "./useApi";

export interface FormHistory {
  id: string;
  medicalRecordId: string | null;
  mspFormId: string;
  formType: string;
  formCode: string;
  formName: string;
  doctorId: string;
  doctorName: string;
  patientId: string;
  patientName: string;
  completionDate: Date;
  especialidad: string;
  templateUrl?: string;
  activo: boolean;
  createdAt: Date;
  fileUrl?: string;
  data: any;
}

interface UseFormHistoryReturn {
  history: FormHistory[];
  loading: boolean;
  error: string | null;
  loadFormHistory: (
    doctorId: string,
    patientId: string,
    formCode?: string
  ) => Promise<boolean>;
}

export const useFormHistory = (): UseFormHistoryReturn => {
  const [history, setHistory] = useState<FormHistory[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { makeRequest } = useApi();
  const loadingRef = useRef(false);

  const loadFormHistory = useCallback(
    async (
      doctorId: string,
      patientId: string,
      formType: string = "all",
      formCode: string = "all"
    ) => {
      const requestKey = `${doctorId}-${patientId}-${formCode}-${formType}`;

      if (loadingRef.current) return false;

      setLoading(true);
      loadingRef.current = true;
      setError(null);

      try {
        const params = new URLSearchParams();
        if (formCode && formCode !== "all") {
          params.append("codigo", formCode);
        }
         if (formType && formType !== "all") {
           params.append("tipo", formType);
         }

        const { ok, data, error } = await makeRequest<{
          history: FormHistory[];
        }>(`/api/history/${doctorId}/${patientId}?${params.toString()}`, {
          method: "GET",
        });

        if (ok && data) {
          setHistory(data.history);
        } else {
          setError(error || "Error al cargar historial de formularios");
        }

        return ok;
      } catch (err) {
        setError("Error al cargar historial de formularios");
        return false;
      } finally {
        setLoading(false);
        loadingRef.current = false;
      }
    },
    [makeRequest, loading]
  );

  return {
    history,
    loading,
    error,
    loadFormHistory,
  };
};
