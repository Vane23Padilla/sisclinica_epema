// src/presentation/hooks/useAudit.ts
"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useApi } from "./useApi";

export interface AuditLog {
  id: string;
  userId: string;
  action: string;
  resourceType: string | null;
  resourceId: string | null;
  details: any;
  ipAddress: string;
  userAgent: string;
  createdAt: string;
  userName?: string; 
  userRole?: string; 
}

export interface AuditLogFormatted extends AuditLog {
  userDisplayName: string;
  roleDisplay: string;
  formattedDate: string;
  formattedTime: string;
}

interface UseAuditReturn {
  logs: AuditLogFormatted[];
  loading: boolean;
  error: string | null;
  loadLogs: (limit?: number) => Promise<void>;
  refresh: () => void;
}

export const useAudit = (
  autoLoad: boolean = true,
  limit: number = 10
): UseAuditReturn => {
  const [logs, setLogs] = useState<AuditLogFormatted[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { makeRequest } = useApi();

  const hasLoadedRef = useRef(false);
  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);

    const formattedDate = date.toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });

    const formattedTime = date.toLocaleTimeString("es-ES", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });

    return { formattedDate, formattedTime };
  };

  const getRoleDisplay = (role: string): string => {
    const roleMap: Record<string, string> = {
      admin: "Administrador",
      doctor: "Médico",
      recepcionista: "Recepcionista",
      enfermera: "Enfermera",
    };
    return roleMap[role] || role;
  };

  const loadLogs = useCallback(
    async (customLimit?: number) => {
      setLoading(true);
      setError(null);

      const safeLimit = Math.min(customLimit || limit, 20);

      const {
        ok,
        data,
        error: apiError,
      } = await makeRequest<{ logs: AuditLog[] }>(
        `/api/audit?limit=${safeLimit}`,
        { method: "GET" }
      );

      if (ok && data) {
        const formattedLogs: AuditLogFormatted[] = data.logs.map((log) => {
          const { formattedDate, formattedTime } = formatDateTime(
            log.createdAt
          );

          return {
            ...log,
            userDisplayName: log.userName || "Usuario Desconocido",
            roleDisplay: getRoleDisplay(log.userRole || "desconocido"),
            formattedDate,
            formattedTime,
          };
        });

        setLogs(formattedLogs);
      } else {
        setError(apiError || "Error al cargar logs de auditoría");
      }

      setLoading(false);
    },
    [makeRequest, limit]
  );

  const refresh = useCallback(() => {
    loadLogs();
  }, [loadLogs]);

  useEffect(() => {
    if (autoLoad && !hasLoadedRef.current) {
      hasLoadedRef.current = true;
      loadLogs();
    }
  }, []);

  return {
    logs,
    loading,
    error,
    loadLogs,
    refresh,
  };
};
