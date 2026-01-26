// src/presentation/hooks/useOIT.ts

import { useState, useEffect, useRef, useCallback } from "react";
import { useApi } from "./useApi";

/**
 * Interfaz para un código OIT
 */
export interface OITCode {
  id: number;
  chapterCode: string;
  chapterName: string;
  setCode: string;
  setName: string;
  oitCode: string;
  oitName: string;
  createdAt: string;
}

/**
 * Valor de retorno del hook useOIT
 */
interface UseOITReturn {
  codes: OITCode[];
  loading: boolean;
  error: string | null;
  searchCodes: (searchTerm: string) => Promise<void>;
  loadAllCodes: () => Promise<void>;
  refresh: () => Promise<void>;
}

/**
 * Hook para gestionar códigos OIT
 * 
 * Este hook maneja la búsqueda y obtención de códigos OIT desde el API,
 * con prevención de loops infinitos mediante useRef.
 * 
 * @param autoLoad - Si debe cargar automáticamente al montar (default: false)
 * @param initialSearch - Término de búsqueda inicial (opcional)
 * 
 * @returns {UseOITReturn} Objeto con códigos, estado y funciones
 * 
 * @example
 * // Uso básico: búsqueda manual
 * const { codes, loading, searchCodes } = useOIT();
 * 
 * // Buscar cuando el usuario escribe
 * await searchCodes("silicosis");
 * 
 * @example
 * // Auto-carga al montar
 * const { codes, loading } = useOIT(true);
 * 
 * @example
 * // Búsqueda inicial
 * const { codes } = useOIT(true, "1.1.01");
 */
export const useOIT = (
  autoLoad: boolean = false,
  initialSearch?: string
): UseOITReturn => {
  // Estados
  const [codes, setCodes] = useState<OITCode[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Hook para hacer requests con autenticación
  const { makeRequest } = useApi();

  // Prevenir loops infinitos
  const hasLoadedRef = useRef(false);
  const lastSearchRef = useRef<string>("");

  /**
   * Carga todos los códigos OIT
   */
  const loadAllCodes = useCallback(async () => {
    setLoading(true);
    setError(null);

    const { ok, data, error: apiError } = await makeRequest("/api/oit", {
      method: "GET",
    });

    if (ok && data) {
      setCodes(data.data || []);
    } else {
      setError(apiError || "Error al cargar códigos OIT");
      setCodes([]);
    }

    setLoading(false);
  }, [makeRequest]);

  /**
   * Busca códigos OIT por término
   * 
   * Características:
   * - Si el término está vacío, limpia los resultados
   * - Previene búsquedas duplicadas consecutivas
   * - Actualiza el estado de loading
   */
  const searchCodes = useCallback(
    async (searchTerm: string) => {
      // Si el término está vacío, limpiar
      if (!searchTerm || searchTerm.trim().length === 0) {
        setCodes([]);
        lastSearchRef.current = "";
        return;
      }

      // Prevenir búsquedas duplicadas consecutivas
      if (searchTerm === lastSearchRef.current) {
        return;
      }

      lastSearchRef.current = searchTerm;
      setLoading(true);
      setError(null);

      const { ok, data, error: apiError } = await makeRequest(
        `/api/oit?search=${encodeURIComponent(searchTerm)}`,
        { method: "GET" }
      );

      if (ok && data) {
        setCodes(data.data || []);
      } else {
        setError(apiError || "Error al buscar códigos OIT");
        setCodes([]);
      }

      setLoading(false);
    },
    [makeRequest]
  );

  /**
   * Refresca los datos (recarga todo)
   */
  const refresh = useCallback(async () => {
    lastSearchRef.current = "";
    await loadAllCodes();
  }, [loadAllCodes]);

  /**
   * Efecto: Auto-carga inicial
   * 
   * Se ejecuta solo UNA VEZ al montar el componente
   * si autoLoad es true.
   */
  useEffect(() => {
    if (autoLoad && !hasLoadedRef.current) {
      hasLoadedRef.current = true;

      if (initialSearch) {
        searchCodes(initialSearch);
      } else {
        loadAllCodes();
      }
    }
  }, [autoLoad, initialSearch, loadAllCodes, searchCodes]);

  return {
    codes,
    loading,
    error,
    searchCodes,
    loadAllCodes,
    refresh,
  };
};