"use client";
import { CompleteForm } from "@/src/domain/entities/CompleteForm";
import { useCallback, useState } from "react";
import { useApi } from "./useApi";

type RegisterCompletePayload = {
  medical_record_id: string;
  msp_form_id: string;
  patient_id: string;
  doctor_id: string;
  data: string;
  file_url: string;

  registerCompleteForm: (
    payload: RegisterCompletePayload
  ) => Promise<{ ok: boolean }>;
  updateCompleteForm: (
    id: string,
    payload: RegisterCompletePayload
  ) => Promise<{ ok: boolean }>;
  getCompleteForm: (
    id: string
  ) => Promise<{ ok: boolean; completeForm: CompleteForm; error: string }>;
  getCompleteByContext: (
    doctorId: string,
    patientId: string,
    mspFormId: string
  ) => Promise<{ ok: boolean; completeForm: CompleteForm; error: string }>;
};
export const useCompleteForms = () => {
  const [completeForm, setCompleteForm] = useState<CompleteForm | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { makeRequest } = useApi();

  const getCompleteByContext = useCallback(
    async (doctorId: string, patientId: string, mspFormId: string) => {
      setIsLoading(true);
      setError(null);
      const { ok, data, error } = await makeRequest<{
        completeForm: CompleteForm;
      }>(`/api/complete-form/context/${doctorId}/${patientId}/${mspFormId}`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });
      if (ok && data) {
        setCompleteForm(data.completeForm);
        setIsLoading(false);
      } else {
        setError(error || "Error al cargar formulario completo");
      }
    },
    [makeRequest]
  );

  const registerCompleteForm = async (
    registerCompletePayload: RegisterCompletePayload
  ) => {
    const { ok, data, error } = await makeRequest<{
      message: string;
    }>("/api/complete-form", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(registerCompletePayload),
    });

    if (ok && data) {
      setIsLoading(false);
    } else {
      setError(error || "Error al registrar formulario completo");
    }
    return ok;
  };

  const updateCompleteForm = useCallback(
    async (id: string, updateCompletePayload: RegisterCompletePayload) => {
      const { ok, data, error } = await makeRequest<{
        message: string;
      }>(`/api/complete-form/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updateCompletePayload),
      });
      if (ok) {
        setIsLoading(false);
      } else {
        setError(error || "Error al actualizar formulario completo");
      }
      return ok;
    },
    [makeRequest]
  );

  const getCompleteForm = useCallback(
    async (id: string) => {
      const { ok, data, error } = await makeRequest<{
        completeForm: CompleteForm;
      }>(`/api/complete-form/${id}`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });

      if (ok && data) {
        setCompleteForm(data.completeForm);
      } else {
        setError(error || "Error al cargar formulario completo");
      }
    },
    [makeRequest]
  );

  return {
    isLoading,
    registerCompleteForm,
    updateCompleteForm,
    getCompleteForm,
    completeForm,
    getCompleteByContext,
    error,
  };
};
