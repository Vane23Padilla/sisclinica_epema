// src/presentation/hooks/useApi.ts
import { handleApiError } from "@/src/utils/error/apiErrorHandler";
import { useEffect, useState } from "react";

interface UseApiOptions {
  onSuccess?: (data: any) => void;
  onError?: (error: string) => void;
}

export const useApi = () => {
  const [isLoading, setIsLoading] = useState(false);

  const makeRequest = async <T>(
    url: string,
    options: RequestInit = {},
    customOptions?: UseApiOptions
  ): Promise<{ ok: boolean; data?: T; error?: string }> => {
    const token = localStorage.getItem("token");

    const config: RequestInit = {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token && { authorization: `Bearer ${token}` }),
        ...options.headers,
      },
    };
    setIsLoading(true);
    try {
      const res = await fetch(url, config);
      const data = await res.json();

      if (!res.ok) {
        const errorMessage = handleApiError(data);
        customOptions?.onError?.(errorMessage);
        return { ok: false, error: errorMessage };
      }

      customOptions?.onSuccess?.(data);
      return { ok: true, data };
    } catch {
      const errorMessage = "Error de conexión";
      customOptions?.onError?.(errorMessage);
      return { ok: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  return {
    isLoading,
    makeRequest,
  };
};
