// src/presentation/hooks/useICD10.ts

import { useState, useEffect, useRef, useCallback } from "react";
import { useApi } from "./useApi";

/**
 * Interface para código CIE-10
 */
export interface ICD10 {
  id: number;
  chapterCode: string;
  chapterName: string;
  setCode: string;
  setName: string;
  icdCode: string;
  icdName: string;
  createdAt?: string;
}

/**
 * Valor de retorno del hook useICD10
 */
interface UseICD10Return {
  codes: ICD10[];              // Códigos CIE-10 encontrados
  loading: boolean;            // Estado de carga
  error: string | null;        // Error si existe
  searchCodes: (searchTerm: string) => Promise<void>;  // Función para buscar
  loadAllCodes: () => Promise<void>;                   // Cargar todos
  refresh: () => Promise<void>;                        // Refrescar
}

/**
 * Hook para gestionar códigos CIE-10
 * 
 * Este hook maneja la búsqueda y obtención de códigos CIE-10 desde el API,
 * con prevención de loops infinitos mediante useRef.
 * 
 * @param autoLoad - Si debe cargar automáticamente al montar (default: false)
 * @param initialSearch - Término de búsqueda inicial (opcional)
 * 
 * @returns {UseICD10Return} Objeto con códigos, estado y funciones
 * 
 * @example
 * // Uso básico: búsqueda manual
 * const { codes, loading, searchCodes } = useICD10();
 * 
 * // Buscar cuando el usuario escribe
 * await searchCodes("cólera");
 * 
 * @example
 * // Auto-carga al montar
 * const { codes, loading } = useICD10(true);
 * 
 * @example
 * // Búsqueda inicial
 * const { codes } = useICD10(true, "A00");
 */
export const useICD10 = (
  autoLoad: boolean = false,
  initialSearch?: string
): UseICD10Return => {
  // Estados
  const [codes, setCodes] = useState<ICD10[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Hook para hacer requests
  const { makeRequest } = useApi();

  // Prevenir loops infinitos
  const hasLoadedRef = useRef(false);
  const lastSearchRef = useRef<string>("");

  /**
   * Carga todos los códigos CIE-10
   */
  const loadAllCodes = useCallback(async () => {
    setLoading(true);
    setError(null);

    const { ok, data, error: apiError } = await makeRequest("/api/icd10", {
      method: "GET",
    });

    if (ok && data) {
      setCodes(data.data || []);
    } else {
      setError(apiError || "Error al cargar códigos CIE-10");
      setCodes([]);
    }

    setLoading(false);
  }, [makeRequest]);

  /**
   * Busca códigos CIE-10 por término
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
        `/api/icd10?search=${encodeURIComponent(searchTerm)}`,
        { method: "GET" }
      );

      if (ok && data) {
        setCodes(data.data || []);
      } else {
        setError(apiError || "Error al buscar códigos CIE-10");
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