// src/presentation/hooks/useDoctors.ts
"use client";

import { useState, useCallback } from "react";
import type { User } from "@/src/domain/entities/User";
import { useApi } from "./useApi";

interface UseDoctorsReturn {
  doctors: User[];
  loading: boolean;
  error: string | null;
  loadDoctors: () => Promise<void>;
  updateDoctor: (
    id: string,
    data: Partial<User>
  ) => Promise<{
    ok: boolean;
    message: string;
  }>;
}

export const useDoctors = (): UseDoctorsReturn => {
  const [doctors, setDoctors] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { makeRequest } = useApi();

  const loadDoctors = useCallback(async () => {
    setLoading(true);
    setError(null);

    const { ok, data, error } = await makeRequest<{ doctors: User[] }>(
      "/api/doctors",
      { method: "GET" }
    );

    if (ok && data) {
      setDoctors(data.doctors);
    } else {
      setError(error || "Error al cargar médicos");
    }

    setLoading(false);
  }, [makeRequest]);

  const updateDoctor = useCallback(
    async (id: string, data: Partial<User>) => {
      const {
        ok,
        data: resData,
        error,
      } = await makeRequest<{
        doctor: User;
      }>(`/api/doctors/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (ok && resData) {
        setDoctors((prev) =>
          prev.map((doctor) =>
            doctor.id === id ? { ...doctor, ...data } : doctor
          )
        );
        return {
          ok: true,
          message: "Médico actualizado correctamente",
        };
      }

      if (!ok && error) {
        setError(error);
        return {
          ok: false,
          message: error || "Error al actualizar médico",
        };
      }
      return {
        ok: false,
        message: error || "Error al actualizar médico",
      };
    },
    [makeRequest]
  );

  return {
    doctors,
    loading,
    error,
    loadDoctors,
    updateDoctor,
  };
};
