import { MspForm } from "@/src/domain/entities/MspForm";
import { useCallback, useState } from "react";
import { useApi } from "./useApi";

interface UseMspFormsReturn {
  mspForms: MspForm[];
  isLoading: boolean;
  error: string | null;
  getMspForms: () => Promise<void>;
}

export const useMspForms = (): UseMspFormsReturn => {
  const [mspForms, setMspForms] = useState<MspForm[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { makeRequest } = useApi();

  const getMspForms = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    const { ok, data, error } = await makeRequest<{
      mspForms: MspForm[];
    }>("/api/msp-forms", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (ok) {
      setMspForms(data!.mspForms);
      setIsLoading(false);
    } else {
      setError(error || "Error al cargar formularios");
      setIsLoading(false);
    }
  }, [makeRequest]);
  return {
    isLoading,
    getMspForms,
    mspForms,
    error,
  };
};
