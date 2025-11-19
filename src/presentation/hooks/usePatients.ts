"use client";

import { useState, useCallback } from "react";
import type { Patient, CreatePatientData } from "../../domain/entities/Patient";
import { useApi } from "./useApi";

interface UsePatientsReturn {
  patients: Patient[];
  error: string | null;
  isLoading: boolean;

  loadPatients: () => Promise<void>;
  loadPatient: (patientId: string) => Promise<Patient | null>;
  loadPatientByCedula: (cedula: string) => Promise<Patient | null>;
  loadPatientByCedulaWithFormStats: (
    cedula: string,
    formCode: string,
    doctorId: string
  ) => Promise<Patient | null>;
  searchPatients: (searchTerm: string) => Promise<Patient[]>;
  createPatient: (
    createPatientData: CreatePatientData
  ) => Promise<{ ok: boolean; message: string }>;
  updatePatient: (
    patientId: string,
    createPatientData: CreatePatientData
  ) => Promise<{
    ok: boolean;
    message: string;
  }>;
}

export const usePatients = (): UsePatientsReturn => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { makeRequest } = useApi();

  const loadPatients = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const {
        ok,
        data,
        error: reqError,
      } = await makeRequest<{
        patients: Patient[];
      }>(`/api/patients`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });

      if (!ok || !data) {
        throw new Error(reqError || "Error al cargar pacientes");
      }

      setPatients(Array.isArray(data.patients) ? data.patients : []);
    } catch (err: any) {
      console.error("loadPatients error:", err);
      setError(err?.message || "Error al cargar pacientes");
    } finally {
      setIsLoading(false);
    }
  }, [makeRequest]);

  const loadPatient = useCallback(
    async (patientId: string): Promise<Patient | null> => {
      if (!patientId) {
        setError("patientId requerido");
        return null;
      }

      setIsLoading(true);
      setError(null);
      try {
        const {
          ok,
          data,
          error: reqError,
        } = await makeRequest<{
          patient: Patient | null;
        }>(`/api/patients/${encodeURIComponent(patientId)}`, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        });

        if (!ok) throw new Error(reqError || "Error al cargar paciente");

        const patient = data?.patient ?? null;
        if (patient) {
          // Actualiza listado con ese único paciente (opcional según tu UX)
          setPatients([patient]);
        }
        return patient;
      } catch (err: any) {
        console.error("loadPatient error:", err);
        setError(err?.message || "Error al cargar paciente");
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [makeRequest]
  );

  const loadPatientByCedula = useCallback(
    async (cedula: string): Promise<Patient | null> => {
      if (!cedula?.trim()) {
        setError("cédula requerida");
        return null;
      }

      setIsLoading(true);
      setError(null);
      try {
        const url = `/api/patients?cedula=${encodeURIComponent(cedula.trim())}`;

        const {
          ok,
          data,
          error: reqError,
        } = await makeRequest<{
          patient: Patient | null;
          message?: string;
        }>(url, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        });

        if (!ok)
          throw new Error(reqError || "Error al cargar paciente por cédula");

        const patient = data?.patient ?? null;

        if (patient) {
          setPatients([patient]);
        } else {
          // Si API responde 200 con patient = null (no encontrado)
          setPatients([]);
        }
        return patient;
      } catch (err: any) {
        console.error("loadPatientByCedula error:", err);
        setError(err?.message || "Error al cargar paciente por cédula");
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [makeRequest]
  );

  const loadPatientByCedulaWithFormStats = useCallback(
    async (
      cedula: string,
      formCode?: string,
      doctorId?: string
    ): Promise<
      | (Patient & {
          totalConsultas: number;
          ultimaConsultaReal: string;
          siguienteNumeroFormulario: number;
          ultimoNumeroFormulario?: string;
          historialClinico?: any;
        })
      | null
    > => {
      if (!cedula?.trim()) {
        setError("cédula requerida");
        return null;
      }

      setIsLoading(true);
      setError(null);
      try {
        let url = `/api/patients?cedula=${encodeURIComponent(cedula.trim())}`;
        if (formCode) {
          url += `&formCode=${encodeURIComponent(formCode)}`;
        }
        if (doctorId) {
          url += `&doctorId=${encodeURIComponent(doctorId)}`;
        }
        const {
          ok,
          data,
          error: reqError,
        } = await makeRequest<{
          patient: Patient & {
            totalConsultas: number;
            ultimaConsultaReal: string;
            siguienteNumeroFormulario: number;
            ultimoNumeroFormulario?: string;
            historialClinico?: any;
          };
          stats?: any;
          message?: string;
        }>(url, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        });

        if (!ok)
          throw new Error(reqError || "Error al cargar paciente por cédula");

        const patient = data?.patient ?? null;
        if (patient) {
          setPatients([patient]);
        } else {
          setPatients([]);
        }
        return patient;
      } catch (err: any) {
        console.error("loadPatientByCedulaWithFormStats error:", err);
        setError(err?.message || "Error al cargar paciente por cédula");
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [makeRequest]
  );

  const createPatient = useCallback(
    async (
      createPatientData: CreatePatientData
    ): Promise<{ ok: boolean; message: string }> => {
      setIsLoading(true);
      setError(null);
      try {
        const {
          ok,
          data,
          error: reqError,
        } = await makeRequest<{
          patient: Patient;
        }>(`/api/patients`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(createPatientData),
        });
        if (!ok || !data) {
          return {
            ok: false,
            message: reqError || "Error al crear paciente",
          };
        }


        setPatients((prev) => [
          ...prev,
          {
            ...data.patient,
            id: data.patient.user_id ?? "",
          },
        ]);
        return {
          ok: true,
          message: "Paciente creado exitosamente",
        };
      } catch (err: any) {
        console.error("createPatient error:", err);
        setError(err?.message || "Error al crear paciente");
        return {
          ok: false,
          message: err?.message || "Error al crear paciente",
        };
      } finally {
        setIsLoading(false);
      }
    },
    [makeRequest]
  );

  const searchPatients = useCallback(
    async (searchTerm: string): Promise<Patient[]> => {
      setIsLoading(true);
      setError(null);
      try {
        const url = `/api/patients?search=${encodeURIComponent(
          searchTerm || ""
        )}`;
        const {
          ok,
          data,
          error: reqError,
        } = await makeRequest<{
          patients: Patient[];
        }>(url, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        });

        if (!ok || !data)
          throw new Error(reqError || "Error al buscar pacientes");

        const list = Array.isArray(data.patients) ? data.patients : [];
        setPatients(list);
        return list;
      } catch (err: any) {
        console.error("searchPatients error:", err);
        setError(err?.message || "Error al buscar pacientes");
        setPatients([]);
        return [];
      } finally {
        setIsLoading(false);
      }
    },
    [makeRequest]
  );

  const updatePatient = useCallback(
    async (
      id: string,
      patientData: CreatePatientData
    ): Promise<{
      ok: boolean;
      message: string;
    }> => {
      setIsLoading(true);
      setError(null);
      try {
        const {
          ok,
          data,
          error: reqError,
        } = await makeRequest<{
          patient: Patient;
        }>(`/api/patients/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patientData),
        });

        if (!ok || !data) {
          return {
            ok: false,
            message: reqError || "Error al actualizar paciente",
          };
        }
        // Actualizar listado de pacientes
        setPatients((prev) =>
          prev.map((p) => (p.id === id ? data.patient : p))
        );
        return {
          ok: true,
          message: "Paciente actualizado correctamente",
        };
      } catch (err: any) {
        setError(err?.message || "Error al actualizar paciente");
        return {
          ok: false,
          message: err?.message || "Error al actualizar paciente",
        };
      } finally {
        setIsLoading(false);
      }
    },
    [makeRequest]
  );

  return {
    patients,
    error,
    isLoading,
    loadPatients,
    loadPatient,
    loadPatientByCedula,
    loadPatientByCedulaWithFormStats,
    searchPatients,
    createPatient,
    updatePatient,
  };
};
