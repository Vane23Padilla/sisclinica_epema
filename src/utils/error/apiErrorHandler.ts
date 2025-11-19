// src/presentation/utils/apiErrorHandler.ts
export interface ApiErrorResponse {
  error?: string;
  message?: string;
}

export const handleApiError = (data: any): string => {
  let errorMessage = "Error en la operación";

  try {
    if (typeof data.error === "string") {
      const parsed = JSON.parse(data.error);
      if (Array.isArray(parsed)) {
        errorMessage = parsed[0]?.message || errorMessage;
      } else if (typeof parsed === "string") {
        errorMessage = parsed;
      } else if (parsed?.message) {
        errorMessage = parsed.message;
      }
    } else if (data.error?.message) {
      errorMessage = data.error.message;
    } else if (typeof data.message === "string") {
      errorMessage = data.message;
    }
  } catch (parseError) {
    if (typeof data.error === "string") {
      errorMessage = data.error;
    }
  }

  return errorMessage;
};
